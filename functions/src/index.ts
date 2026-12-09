import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { setGlobalOptions } from "firebase-functions/v2";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";

// Région : doit rester cohérente avec VITE_FUNCTIONS_REGION et avec l'emplacement de Firestore (voir FIREBASE_SETUP.md).
setGlobalOptions({ region: "europe-west1", maxInstances: 10 });

initializeApp();
const db = getFirestore();

/** Compte administrateur : seul compte autorisé à générer des codes (doit être identique dans firestore.rules). */
const ADMIN_EMAIL = "troptoptech@gmail.com";
const APP_NAME = "TROPTOP Code Bénin";

/** Mot de passe d'application Gmail du compte ADMIN_EMAIL (secret, jamais dans le code). */
const GMAIL_APP_PASSWORD = defineSecret("GMAIL_APP_PASSWORD");
/** URL publique de l'application, ex. https://mon-projet.web.app (optionnel, ajoutée dans les emails). */
const APP_URL = defineString("APP_URL", { default: "" });

const CODE_TTL_DAYS = 14;
const MAX_ATTEMPTS = 5;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans O, I, 0, 1 pour éviter les confusions

// ---------------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------------

function assertAdmin(req: CallableRequest): string {
  const token = req.auth?.token;
  const email = String(token?.email ?? "").toLowerCase();
  if (!req.auth || email !== ADMIN_EMAIL || token?.email_verified !== true) {
    throw new HttpsError("permission-denied", "Action réservée à l'administrateur.");
  }
  return req.auth.uid;
}

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeCode(): string {
  let raw = "";
  for (let i = 0; i < 8; i++) raw += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `TROP-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

/** Normalise la saisie : majuscules, sans tirets ni espaces, préfixe TROP optionnel. */
function normalizeCode(input: unknown): string {
  let code = String(input ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length === 8) code = `TROP${code}`;
  return code;
}

function hashCode(uid: string, normalized: string): string {
  return createHash("sha256").update(`${uid}:${normalized}`).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function mailer() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: ADMIN_EMAIL, pass: GMAIL_APP_PASSWORD.value().replace(/\s+/g, "") },
  });
}

async function sendMail(to: string, subject: string, text: string, html: string) {
  await mailer().sendMail({
    from: `"TROPTOP Tech" <${ADMIN_EMAIL}>`,
    to,
    subject,
    text,
    html,
  });
}

function layout(bodyHtml: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.55">
  <div style="font-size:18px;font-weight:700;color:#047857;margin-bottom:16px">${APP_NAME}</div>
  ${bodyHtml}
  <p style="margin-top:28px;color:#64748b;font-size:12px">L'équipe TROPTOP Tech · ${ADMIN_EMAIL}</p>
</div>`;
}

// ---------------------------------------------------------------------------
// 1) Création de compte : email à l'utilisateur + notification à l'administrateur
// ---------------------------------------------------------------------------

export const onUserSignup = onDocumentCreated(
  { document: "users/{uid}", secrets: [GMAIL_APP_PASSWORD] },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const data = snap.data();
    if (data.welcomeEmailSentAt) return; // déjà traité (les déclencheurs peuvent être rejoués)

    const email = String(data.email ?? "").trim();
    if (!email || email.toLowerCase() === ADMIN_EMAIL) return;
    const name = String(data.displayName ?? "").trim() || "";
    const hello = name ? `Bonjour ${esc(name)},` : "Bonjour,";
    const appUrl = APP_URL.value();

    const userText =
      `${name ? `Bonjour ${name}` : "Bonjour"},\n\n` +
      `Vous avez essayé de créer un compte sur ${APP_NAME} avec l'adresse ${email}.\n\n` +
      `Votre compte est bien enregistré, mais l'accès à l'application nécessite un code de connexion. ` +
      `L'administrateur vous communiquera ce code après paiement.\n\n` +
      `Dès que vous l'aurez reçu, ouvrez l'application${appUrl ? ` (${appUrl})` : ""}, connectez-vous ` +
      `et saisissez-le dans la fenêtre d'activation.\n\n` +
      `Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.\n\n` +
      `L'équipe TROPTOP Tech`;

    const userHtml = layout(`
  <p>${hello}</p>
  <p>Vous avez essayé de créer un compte sur <strong>${APP_NAME}</strong> avec l'adresse <strong>${esc(email)}</strong>.</p>
  <p>Votre compte est bien enregistré, mais l'accès à l'application nécessite un <strong>code de connexion</strong>.
     L'administrateur vous communiquera ce code <strong>après paiement</strong>.</p>
  <p>Dès que vous l'aurez reçu, ouvrez l'application${appUrl ? ` (<a href="${esc(appUrl)}">${esc(appUrl)}</a>)` : ""},
     connectez-vous et saisissez-le dans la fenêtre d'activation.</p>
  <p style="color:#64748b">Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.</p>`);

    try {
      await sendMail(email, `${APP_NAME} — Votre demande de création de compte`, userText, userHtml);
      await snap.ref.update({ welcomeEmailSentAt: FieldValue.serverTimestamp() });
    } catch (err) {
      logger.error("Échec de l'envoi de l'email de bienvenue", err);
      await snap.ref.update({ welcomeEmailError: String((err as Error)?.message ?? err).slice(0, 300) });
    }

    // Notification à l'administrateur (échec non bloquant)
    try {
      await sendMail(
        ADMIN_EMAIL,
        `Nouvelle demande de compte : ${email}`,
        `Nouvelle demande de compte sur ${APP_NAME}.\n\nNom : ${name || "—"}\nEmail : ${email}\n\n` +
          `Après réception du paiement, générez son code depuis l'onglet Admin${appUrl ? ` : ${appUrl}` : "."}`,
        layout(`
  <p><strong>Nouvelle demande de compte</strong></p>
  <p>Nom : ${esc(name) || "—"}<br>Email : ${esc(email)}</p>
  <p>Après réception du paiement, générez son code depuis l'onglet <strong>Admin</strong>${
    appUrl ? ` : <a href="${esc(appUrl)}">${esc(appUrl)}</a>` : "."
  }</p>`)
      );
    } catch (err) {
      logger.error("Échec de la notification à l'administrateur", err);
    }
  }
);

// ---------------------------------------------------------------------------
// 2) Administrateur : générer un code pour un utilisateur
// ---------------------------------------------------------------------------

export const generateAccessCode = onCall({ secrets: [GMAIL_APP_PASSWORD] }, async (req) => {
  const adminUid = assertAdmin(req);
  const uid = req.data?.uid;
  const sendEmail = req.data?.sendEmail === true;
  if (typeof uid !== "string" || uid.length < 1 || uid.length > 128) {
    throw new HttpsError("invalid-argument", "Utilisateur invalide.");
  }

  const userRef = db.doc(`users/${uid}`);
  const userSnap = await userRef.get();
  if (!userSnap.exists) throw new HttpsError("not-found", "Utilisateur introuvable.");
  const user = userSnap.data()!;
  if (user.status === "active") throw new HttpsError("failed-precondition", "Ce compte est déjà actif.");
  if (user.status === "revoked") {
    throw new HttpsError("failed-precondition", "Ce compte est suspendu : réactivez-le d'abord.");
  }

  const code = makeCode();
  const expiresAtMs = Date.now() + CODE_TTL_DAYS * 24 * 60 * 60 * 1000;
  // Seul un hachage est conservé : le code en clair n'existe que dans la réponse renvoyée à l'administrateur.
  await db.doc(`accessCodes/${uid}`).set({
    hash: hashCode(uid, normalizeCode(code)),
    createdAt: FieldValue.serverTimestamp(),
    expiresAt: Timestamp.fromMillis(expiresAtMs),
    attempts: 0,
    used: false,
    createdBy: adminUid,
  });
  await userRef.update({ codeGeneratedAt: FieldValue.serverTimestamp() });

  let emailSent = false;
  if (sendEmail && user.email) {
    const name = String(user.displayName ?? "").trim();
    const appUrl = APP_URL.value();
    try {
      await sendMail(
        String(user.email),
        `${APP_NAME} — Votre code de connexion`,
        `${name ? `Bonjour ${name}` : "Bonjour"},\n\nVoici votre code de connexion : ${code}\n\n` +
          `Ouvrez l'application${appUrl ? ` (${appUrl})` : ""}, connectez-vous avec ${user.email} ` +
          `puis saisissez ce code dans la fenêtre d'activation.\n\nCe code est personnel et valable ${CODE_TTL_DAYS} jours.\n\nL'équipe TROPTOP Tech`,
        layout(`
  <p>${name ? `Bonjour ${esc(name)},` : "Bonjour,"}</p>
  <p>Voici votre code de connexion :</p>
  <p style="font-size:26px;font-weight:700;letter-spacing:3px;font-family:monospace;background:#ecfdf5;color:#065f46;padding:14px;text-align:center;border-radius:8px">${esc(code)}</p>
  <p>Ouvrez l'application${appUrl ? ` (<a href="${esc(appUrl)}">${esc(appUrl)}</a>)` : ""}, connectez-vous avec
     <strong>${esc(user.email)}</strong> puis saisissez ce code dans la fenêtre d'activation.</p>
  <p style="color:#64748b">Ce code est personnel et valable ${CODE_TTL_DAYS} jours.</p>`)
      );
      emailSent = true;
    } catch (err) {
      logger.error("Échec de l'envoi du code par email", err);
    }
  }

  return { code, expiresAt: expiresAtMs, emailSent };
});

// ---------------------------------------------------------------------------
// 3) Utilisateur : saisir son code pour activer le compte
// ---------------------------------------------------------------------------

export const redeemAccessCode = onCall(async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Connexion requise.");
  const uid = req.auth.uid;
  const normalized = normalizeCode(req.data?.code);
  if (normalized.length !== 12) {
    throw new HttpsError("invalid-argument", "Le code doit ressembler à TROP-XXXX-XXXX.");
  }

  const userRef = db.doc(`users/${uid}`);
  const codeRef = db.doc(`accessCodes/${uid}`);

  type Outcome = { kind: "ok" } | { kind: "wrong"; remaining: number } | { kind: "error"; error: HttpsError };

  const outcome = await db.runTransaction<Outcome>(async (tx) => {
    const [userSnap, codeSnap] = await Promise.all([tx.get(userRef), tx.get(codeRef)]);
    if (!userSnap.exists) {
      return { kind: "error", error: new HttpsError("not-found", "Profil introuvable. Reconnectez-vous.") };
    }
    const status = userSnap.data()!.status;
    if (status === "active") return { kind: "ok" };
    if (status === "revoked") {
      return { kind: "error", error: new HttpsError("permission-denied", "Accès suspendu. Contactez l'administrateur.") };
    }
    if (!codeSnap.exists) {
      return {
        kind: "error",
        error: new HttpsError(
          "failed-precondition",
          "Aucun code n'a encore été généré pour votre compte. L'administrateur vous l'enverra après paiement."
        ),
      };
    }
    const c = codeSnap.data()!;
    if (c.used) {
      return { kind: "error", error: new HttpsError("failed-precondition", "Ce code a déjà été utilisé.") };
    }
    if ((c.expiresAt as Timestamp).toMillis() < Date.now()) {
      return {
        kind: "error",
        error: new HttpsError("failed-precondition", "Ce code a expiré. Demandez-en un nouveau à l'administrateur."),
      };
    }
    if ((c.attempts ?? 0) >= MAX_ATTEMPTS) {
      return {
        kind: "error",
        error: new HttpsError(
          "resource-exhausted",
          "Trop de tentatives. Demandez un nouveau code à l'administrateur."
        ),
      };
    }

    if (!safeEqualHex(String(c.hash), hashCode(uid, normalized))) {
      const attempts = (c.attempts ?? 0) + 1;
      tx.update(codeRef, { attempts });
      return { kind: "wrong", remaining: MAX_ATTEMPTS - attempts };
    }

    tx.update(codeRef, { used: true, usedAt: FieldValue.serverTimestamp() });
    tx.update(userRef, { status: "active", activatedAt: FieldValue.serverTimestamp() });
    return { kind: "ok" };
  });

  if (outcome.kind === "error") throw outcome.error;
  if (outcome.kind === "wrong") {
    throw new HttpsError(
      "permission-denied",
      outcome.remaining > 0
        ? `Code incorrect. Il vous reste ${outcome.remaining} tentative${outcome.remaining > 1 ? "s" : ""}.`
        : "Code incorrect. Trop de tentatives : demandez un nouveau code à l'administrateur."
    );
  }
  return { ok: true };
});

// ---------------------------------------------------------------------------
// 4) Administrateur : activer / suspendre / remettre en attente
// ---------------------------------------------------------------------------

export const setUserStatus = onCall(async (req) => {
  assertAdmin(req);
  const uid = req.data?.uid;
  const status = req.data?.status;
  if (typeof uid !== "string" || uid.length < 1 || uid.length > 128) {
    throw new HttpsError("invalid-argument", "Utilisateur invalide.");
  }
  if (!["pending", "active", "revoked"].includes(status)) {
    throw new HttpsError("invalid-argument", "Statut invalide.");
  }
  const userRef = db.doc(`users/${uid}`);
  if (!(await userRef.get()).exists) throw new HttpsError("not-found", "Utilisateur introuvable.");

  const patch: Record<string, unknown> = { status };
  if (status === "active") patch.activatedAt = FieldValue.serverTimestamp();
  await userRef.update(patch);
  // Un changement de statut invalide tout code en attente.
  await db.doc(`accessCodes/${uid}`).delete();
  return { ok: true };
});
