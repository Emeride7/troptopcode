import type { ExamQuestion } from "./questions";

/**
 * Questions complémentaires (cours + catalogue de panneaux). Rédigées à partir des cours de l'application :
 * à faire valider par un moniteur ou par les textes officiels avant diffusion large.
 */
export const EXTRA_QUESTIONS: ExamQuestion[] = [
  {
    "id": "x001",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Arrêt au poste de gendarmerie",
      "Sortie de zone 30",
      "Accès interdit aux véhicules à moteur (sauf cyclos)",
      "Accès interdit aux véhicules à traction animale"
    ],
    "answerIndex": 2,
    "explanation": "Interdit aux voitures, camions et motos ; autorisé aux cyclomoteurs et cycles.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B7a"
  },
  {
    "id": "x002",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Limitation de charge par essieu (2,5 t)",
      "Accès interdit aux motocyclettes",
      "Accès interdit à tous les véhicules",
      "Interdiction de tourner à droite"
    ],
    "answerIndex": 1,
    "explanation": "Accès interdit aux motos et motocyclettes légères.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B9h"
  },
  {
    "id": "x003",
    "question": "Le permis présenté lors d'un contrôle doit correspondre :",
    "options": [
      "À la couleur du véhicule",
      "Au pays d'achat du véhicule",
      "À la catégorie du véhicule conduit",
      "À l'âge du véhicule"
    ],
    "answerIndex": 2,
    "explanation": "Permis valide correspondant à la catégorie du véhicule.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie1"
  },
  {
    "id": "x004",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Limitation de largeur (2,5 m)",
      "Accès interdit aux piétons",
      "Fin de toutes les interdictions",
      "Dépassement interdit aux poids lourds (> 3,5 t)"
    ],
    "answerIndex": 0,
    "explanation": "Accès interdit aux véhicules dont la largeur, chargement compris, dépasse 2,5 m.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B11"
  },
  {
    "id": "x005",
    "question": "À 90 km/h sur route sèche, la distance d'arrêt :",
    "options": [
      "Est d'environ 5 m",
      "Reste inférieure à 30 m",
      "Dépasse 70 m",
      "Est d'environ 14 m"
    ],
    "answerIndex": 2,
    "explanation": "Elle dépasse 70 m à 90 km/h.",
    "category": "Vitesse et distances",
    "seriesId": "serie1"
  },
  {
    "id": "x006",
    "question": "Sur une voie rapide, l'arrêt est :",
    "options": [
      "Autorisé pour attendre un passager",
      "Autorisé pour téléphoner",
      "Interdit, sauf sur la bande d'arrêt d'urgence en cas de panne",
      "Autorisé partout"
    ],
    "answerIndex": 2,
    "explanation": "Les voies rapides interdisent l'arrêt, hors bande d'arrêt d'urgence en panne.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie1"
  },
  {
    "id": "x007",
    "question": "Pourquoi faire des pauses régulières ?",
    "options": [
      "Pour consulter son téléphone",
      "Pour économiser le carburant",
      "Pour refroidir les pneus",
      "Pour prévenir les micro-sommeils"
    ],
    "answerIndex": 3,
    "explanation": "La fatigue est l'une des trois causes majeures d'accidents graves.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie1"
  },
  {
    "id": "x008",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Fin d’interdiction de dépasser",
      "Circulation interdite à tout véhicule",
      "Limitation de hauteur (3,5 m)",
      "Fin d'interdiction d'usage du klaxon"
    ],
    "answerIndex": 0,
    "explanation": "Blanc barré de noir : le dépassement est de nouveau possible.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B34"
  },
  {
    "id": "x009",
    "question": "Lequel de ces documents est exigé lors d'un contrôle ?",
    "options": [
      "Le titre de propriété du véhicule",
      "L'attestation d'assurance en cours de validité",
      "Un certificat médical annuel",
      "Le passeport du conducteur"
    ],
    "answerIndex": 1,
    "explanation": "Permis, carte grise, assurance et visite technique à jour (art. 21).",
    "category": "Conducteur et véhicule",
    "seriesId": "serie1"
  },
  {
    "id": "x010",
    "question": "Avant de repartir d'un STOP, dans quel ordre regarde-t-on ?",
    "options": [
      "Droite uniquement",
      "Gauche uniquement",
      "Droite, gauche, puis droite",
      "Inutile : l'arrêt suffit"
    ],
    "answerIndex": 2,
    "explanation": "On contrôle droite, gauche, puis de nouveau droite.",
    "category": "Priorités",
    "seriesId": "serie1"
  },
  {
    "id": "x011",
    "question": "Que faut-il faire avant de sortir d'un giratoire ?",
    "options": [
      "Activer le clignotant gauche",
      "Couper les feux",
      "Activer le clignotant droit",
      "Freiner jusqu'à l'arrêt"
    ],
    "answerIndex": 2,
    "explanation": "On signale sa sortie avec le clignotant droit.",
    "category": "Priorités",
    "seriesId": "serie1"
  },
  {
    "id": "x012",
    "question": "À quelle fréquence faire une pause en long trajet ?",
    "options": [
      "Une seule fois par jour",
      "Toutes les 8 heures",
      "Jamais, si l'on n'est pas fatigué",
      "Toutes les 2 heures"
    ],
    "answerIndex": 3,
    "explanation": "Une pause toutes les 2 heures prévient les micro-sommeils.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie1"
  },
  {
    "id": "x013",
    "question": "Quand peut-on déplacer un blessé ?",
    "options": [
      "Jamais, quelles que soient les circonstances",
      "Seulement en cas de danger mortel immédiat (feu, explosion)",
      "Toujours, pour l'allonger",
      "Dès que possible, pour le conduire à l'hôpital"
    ],
    "answerIndex": 1,
    "explanation": "Déplacement uniquement en cas de danger mortel immédiat.",
    "category": "Secourisme",
    "seriesId": "serie1"
  },
  {
    "id": "x014",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Tout droit ou à gauche obligatoire",
      "Passage obligatoire tout droit",
      "Contournement obligatoire par la gauche",
      "Tout droit ou à droite obligatoire"
    ],
    "answerIndex": 2,
    "explanation": "Vous devez passer à gauche de l'îlot ou du terre-plein.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B21a2"
  },
  {
    "id": "x015",
    "question": "Un panneau carré ou rectangulaire bleu ou vert est généralement :",
    "options": [
      "De priorité absolue",
      "D'indication",
      "D'interdiction",
      "De danger"
    ],
    "answerIndex": 1,
    "explanation": "Les panneaux d'indication renseignent sans obliger ni interdire.",
    "category": "Signalisation",
    "seriesId": "serie1"
  },
  {
    "id": "x016",
    "question": "Pourquoi la vitesse pèse-t-elle autant dans la distance de freinage ?",
    "options": [
      "Parce qu'elle ne compte pas",
      "Parce qu'elle intervient au carré",
      "Parce qu'elle intervient une seule fois",
      "Parce qu'elle dépend uniquement de la météo"
    ],
    "answerIndex": 1,
    "explanation": "Distance de freinage proportionnelle au carré de la vitesse.",
    "category": "Vitesse et distances",
    "seriesId": "serie1"
  },
  {
    "id": "x017",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Impasse",
      "Station de taxis",
      "Emplacement d'arrêt d'urgence",
      "Arrêt d'autobus"
    ],
    "answerIndex": 3,
    "explanation": "Emplacement réservé à l'arrêt des bus ; arrêt et stationnement interdits aux autres véhicules.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "C6"
  },
  {
    "id": "x018",
    "question": "Est-il permis de s'arrêter sur un passage piéton ?",
    "options": [
      "Oui, brièvement",
      "Oui, avec les feux de détresse",
      "Non, ni sur les 5 m en amont",
      "Oui, la nuit"
    ],
    "answerIndex": 2,
    "explanation": "Arrêt et stationnement interdits sur les passages piétons et à moins de 5 m en amont.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie1"
  },
  {
    "id": "x019",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Allumez vos feux (obligation)",
      "Direction obligatoire à droite",
      "Direction obligatoire à la prochaine intersection : à gauche",
      "Passage obligatoire tout droit"
    ],
    "answerIndex": 2,
    "explanation": "À la prochaine intersection, vous devez obligatoirement tourner à gauche.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B21c2"
  },
  {
    "id": "x020",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Travaux",
      "Chaussée glissante (temporaire)",
      "Risque de bouchon",
      "Projection de gravillons"
    ],
    "answerIndex": 0,
    "explanation": "Annonce une zone de chantier : ralentissez et protégez le personnel au sol.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "AK5"
  },
  {
    "id": "x021",
    "question": "Quelle couleur signale une déviation ou un chantier temporaire ?",
    "options": [
      "Le vert",
      "Le jaune",
      "Le blanc",
      "Le noir"
    ],
    "answerIndex": 1,
    "explanation": "Jaune = signalisation temporaire (chantier).",
    "category": "Signalisation",
    "seriesId": "serie1"
  },
  {
    "id": "x022",
    "question": "Que faut-il faire du contact des véhicules accidentés ?",
    "options": [
      "Le mettre sur radio",
      "Le rallumer plusieurs fois",
      "Le laisser allumé",
      "Le couper"
    ],
    "answerIndex": 3,
    "explanation": "Couper le contact limite le risque d'incendie.",
    "category": "Secourisme",
    "seriesId": "serie1"
  },
  {
    "id": "x023",
    "question": "Un conducteur peut-il consulter un écran vidéo en conduisant ?",
    "options": [
      "Non, c'est interdit",
      "Oui, uniquement la nuit",
      "Oui, si le son est coupé",
      "Oui, sur route droite"
    ],
    "answerIndex": 0,
    "explanation": "L'article 15 interdit aussi la consultation d'un écran vidéo.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie1"
  },
  {
    "id": "x024",
    "question": "Quelle vitesse est le repère aux abords des hôpitaux et des marchés ?",
    "options": [
      "90 km/h",
      "70 km/h",
      "30 km/h",
      "50 km/h"
    ],
    "answerIndex": 2,
    "explanation": "30 km/h aux abords des écoles, hôpitaux et marchés.",
    "category": "Vitesse et distances",
    "seriesId": "serie1"
  },
  {
    "id": "x025",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Arrêt et stationnement interdits",
      "Accès interdit aux cycles",
      "Entrée d'une zone 30",
      "Accès interdit aux véhicules à moteur (sauf cyclos)"
    ],
    "answerIndex": 0,
    "explanation": "Fond bleu, croix rouge : ni arrêt ni stationnement.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "B6d"
  },
  {
    "id": "x026",
    "question": "À quelle distance environ un panneau de danger est-il placé avant le danger en agglomération ?",
    "options": [
      "5 m",
      "50 m",
      "Au niveau exact du danger",
      "500 m"
    ],
    "answerIndex": 1,
    "explanation": "En ville, le panneau de danger est placé environ 50 m avant le danger.",
    "category": "Signalisation",
    "seriesId": "serie1"
  },
  {
    "id": "x027",
    "question": "Dans quel sens et de quel côté se gare-t-on ?",
    "options": [
      "Au milieu de la chaussée",
      "Peu importe",
      "À contresens, côté gauche",
      "Dans le sens de la circulation, au bord droit de la chaussée"
    ],
    "answerIndex": 3,
    "explanation": "Bonne pratique de stationnement.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie1"
  },
  {
    "id": "x028",
    "question": "Quelle forme caractérise un panneau de prescription (interdiction ou obligation) ?",
    "options": [
      "Le triangle",
      "Le losange",
      "L'octogone",
      "Le rond"
    ],
    "answerIndex": 3,
    "explanation": "Rond = prescription ; triangle = danger.",
    "category": "Signalisation",
    "seriesId": "serie1"
  },
  {
    "id": "x029",
    "question": "Les limites de 30, 50 et 90 km/h sont :",
    "options": [
      "Valables uniquement de jour",
      "Des maximums à réduire selon la visibilité",
      "Des vitesses obligatoires",
      "Des minimums"
    ],
    "answerIndex": 1,
    "explanation": "Pluie, poussière ou nuit : on roule plus lentement que le plafond.",
    "category": "Vitesse et distances",
    "seriesId": "serie1"
  },
  {
    "id": "x030",
    "question": "Quelle sanction suit en général une contravention simple ?",
    "options": [
      "Une amende",
      "Cinq ans de prison",
      "L'annulation automatique du permis",
      "La confiscation du véhicule"
    ],
    "answerIndex": 0,
    "explanation": "Les montants des amendes sont fixés par décret.",
    "category": "Sanctions",
    "seriesId": "serie1"
  },
  {
    "id": "x031",
    "question": "À quelle date la loi n° 2026-18 a-t-elle été promulguée ?",
    "options": [
      "Le 1er janvier 2027",
      "Le 26 octobre 2026",
      "Le 10 novembre 2026",
      "Le 10 novembre 1956"
    ],
    "answerIndex": 2,
    "explanation": "Adoptée le 26 octobre 2026 par l'Assemblée nationale, la loi a été promulguée le 10 novembre 2026.",
    "category": "Loi 2026-18",
    "seriesId": "serie1"
  },
  {
    "id": "x032",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Succession de virages (1er à gauche)",
      "Ralentisseur",
      "Enfants (proximité d'école)",
      "Descente dangereuse"
    ],
    "answerIndex": 3,
    "explanation": "Pente de 10 % : 10 m de dénivelé pour 100 m parcourus. Rétrogradez pour utiliser le frein moteur.",
    "category": "Signalisation",
    "seriesId": "serie1",
    "signCode": "A16"
  },
  {
    "id": "x033",
    "question": "L'article 14 de la loi rend obligatoire :",
    "options": [
      "La ceinture de sécurité pour tous les occupants équipés",
      "Le triangle sur les motos",
      "Le casque pour les cyclistes",
      "Le gilet jaune pour les piétons"
    ],
    "answerIndex": 0,
    "explanation": "Article 14 : ceinture obligatoire à toutes les places équipées.",
    "category": "Loi 2026-18",
    "seriesId": "serie1"
  },
  {
    "id": "x034",
    "question": "Quel est le numéro des sapeurs-pompiers au Bénin ?",
    "options": [
      "118",
      "117",
      "18",
      "17"
    ],
    "answerIndex": 0,
    "explanation": "Sapeurs-pompiers : 118.",
    "category": "Secourisme",
    "seriesId": "serie1"
  },
  {
    "id": "x035",
    "question": "La nuit, la distance de sécurité doit être :",
    "options": [
      "Inchangée",
      "Augmentée",
      "Réduite",
      "Supprimée"
    ],
    "answerIndex": 1,
    "explanation": "La visibilité est moindre : 3 à 4 secondes.",
    "category": "Vitesse et distances",
    "seriesId": "serie1"
  },
  {
    "id": "x036",
    "question": "Au vert, que faites-vous des usagers déjà engagés dans le carrefour ?",
    "options": [
      "Vous passez en premier",
      "Vous klaxonnez",
      "Vous les dépassez",
      "Vous les laissez dégager"
    ],
    "answerIndex": 3,
    "explanation": "On passe après avoir laissé sortir les usagers déjà engagés.",
    "category": "Feux tricolores",
    "seriesId": "serie1"
  },
  {
    "id": "x037",
    "question": "À l'arrêt à un feu, que devez-vous éviter ?",
    "options": [
      "De regarder le feu",
      "D'empiéter sur le passage piéton ou le sas vélo",
      "De mettre le frein à main",
      "De couper le moteur"
    ],
    "answerIndex": 1,
    "explanation": "Ne jamais empiéter sur le passage piéton ni sur le sas vélo.",
    "category": "Feux tricolores",
    "seriesId": "serie1"
  },
  {
    "id": "x038",
    "question": "Comment dégager le passage à un véhicule d'urgence ?",
    "options": [
      "Se ranger calmement à droite, sans manœuvre brutale",
      "Accélérer pour le devancer",
      "S'arrêter au milieu de la route",
      "Se déporter brusquement à gauche"
    ],
    "answerIndex": 0,
    "explanation": "Sirène et gyrophare : on dégage le passage calmement à droite.",
    "category": "Priorités",
    "seriesId": "serie1"
  },
  {
    "id": "x039",
    "question": "Un conducteur refuse le dépistage de stupéfiants. Ce comportement est :",
    "options": [
      "Un délit routier",
      "Autorisé s'il se sent sobre",
      "Une simple contravention",
      "Sans conséquence la première fois"
    ],
    "answerIndex": 0,
    "explanation": "Conduire sous stupéfiants ou refuser le dépistage fait partie des délits routiers.",
    "category": "Loi 2026-18",
    "seriesId": "serie1"
  },
  {
    "id": "x040",
    "question": "Vous laissez votre véhicule et vous vous éloignez. C'est :",
    "options": [
      "Un dépassement",
      "Un arrêt",
      "Une halte autorisée partout",
      "Du stationnement"
    ],
    "answerIndex": 3,
    "explanation": "Stationnement : véhicule quitté par son conducteur ou immobilisé durablement.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie1"
  },
  {
    "id": "x041",
    "question": "Lire un message à 50 km/h revient à parcourir environ combien les yeux fermés ?",
    "options": [
      "30 m",
      "3 m",
      "3 km",
      "300 m"
    ],
    "answerIndex": 0,
    "explanation": "Environ 30 m sans regarder la route.",
    "category": "Vitesse et distances",
    "seriesId": "serie1"
  },
  {
    "id": "x042",
    "question": "Que faut-il vérifier régulièrement sur son véhicule ?",
    "options": [
      "Les pneus et l'éclairage",
      "Les tapis",
      "La couleur de la peinture",
      "La radio"
    ],
    "answerIndex": 0,
    "explanation": "Pneus et éclairage sont à contrôler régulièrement.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie1"
  },
  {
    "id": "x043",
    "question": "Avant de quitter votre véhicule garé, vous devez :",
    "options": [
      "Laisser le moteur tourner",
      "Laisser les clés sur le contact",
      "Éteindre seulement les feux",
      "Serrer le frein à main et engager une vitesse (ou P)"
    ],
    "answerIndex": 3,
    "explanation": "Frein à main serré et vitesse engagée.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie2"
  },
  {
    "id": "x044",
    "question": "Se garer devant une entrée charretière est :",
    "options": [
      "Interdit",
      "Autorisé",
      "Autorisé la nuit",
      "Autorisé pour moins d'une heure"
    ],
    "answerIndex": 0,
    "explanation": "On ne bloque pas les entrées charretières.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie2"
  },
  {
    "id": "x045",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Stationnement interdit",
      "Fin de toutes les interdictions",
      "Limitation de hauteur (3,5 m)",
      "Entrée d'une zone 30"
    ],
    "answerIndex": 2,
    "explanation": "Accès interdit aux véhicules dont la hauteur totale dépasse 3,5 m.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B12"
  },
  {
    "id": "x046",
    "question": "Jusqu'où une interdiction signalée par un panneau est-elle valable ?",
    "options": [
      "Pendant exactement 1 km",
      "Jusqu'à la sortie de la ville, dans tous les cas",
      "Jusqu'au panneau de fin d'interdiction ou la prochaine intersection",
      "Uniquement devant le panneau"
    ],
    "answerIndex": 2,
    "explanation": "L'interdiction vaut jusqu'à son panneau de fin ou la prochaine intersection.",
    "category": "Signalisation",
    "seriesId": "serie2"
  },
  {
    "id": "x047",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Limitation de tonnage (5,5 t)",
      "Limitation de largeur (2,5 m)",
      "Arrêt au poste de gendarmerie",
      "Accès interdit aux véhicules à moteur (sauf cyclos)"
    ],
    "answerIndex": 0,
    "explanation": "Accès interdit aux véhicules dont le poids total excède 5,5 tonnes.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B13"
  },
  {
    "id": "x048",
    "question": "De quoi dépend la distance de freinage ?",
    "options": [
      "De la vitesse au carré, des pneus, des freins et de l'adhérence",
      "De rien : elle est toujours identique",
      "Uniquement du poids du conducteur",
      "Uniquement de la couleur du véhicule"
    ],
    "answerIndex": 0,
    "explanation": "La vitesse intervient au carré : doubler la vitesse quadruple le freinage.",
    "category": "Vitesse et distances",
    "seriesId": "serie2"
  },
  {
    "id": "x049",
    "question": "Que contrôle-t-on par un coup d'œil direct par-dessus l'épaule ?",
    "options": [
      "Le moteur",
      "Le compteur",
      "La route devant",
      "L'angle mort"
    ],
    "answerIndex": 3,
    "explanation": "Étape 3 : vérifier l'angle mort.",
    "category": "Dépassement",
    "seriesId": "serie2"
  },
  {
    "id": "x050",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Autres dangers",
      "Ralentisseur",
      "Passage à niveau sans barrière",
      "Chaussée rétrécie par la gauche"
    ],
    "answerIndex": 3,
    "explanation": "La voie se rétrécit sur le côté gauche. Surveillez les véhicules qui se rabattent.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "A3b"
  },
  {
    "id": "x051",
    "question": "Quels comportements peuvent mener à la suspension ou à l'annulation du permis ?",
    "options": [
      "Rouler de jour",
      "Oublier de klaxonner",
      "Garer à droite",
      "Un excès de 50 km/h ou plus, l'alcoolémie ≥ 0,8 g/L, le délit de fuite"
    ],
    "answerIndex": 3,
    "explanation": "Les grands excès de vitesse, l'alcoolémie élevée et le délit de fuite.",
    "category": "Sanctions",
    "seriesId": "serie2"
  },
  {
    "id": "x052",
    "question": "Un panneau rond à bord rouge est un panneau :",
    "options": [
      "D'obligation",
      "D'indication",
      "D'interdiction",
      "De danger"
    ],
    "answerIndex": 2,
    "explanation": "Rond à bord rouge = interdiction.",
    "category": "Signalisation",
    "seriesId": "serie2"
  },
  {
    "id": "x053",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Limitation de largeur (2,5 m)",
      "Accès interdit aux véhicules de marchandises",
      "Interdiction de tourner à gauche",
      "Fin de limitation de vitesse"
    ],
    "answerIndex": 1,
    "explanation": "Interdit aux camions et véhicules affectés au transport de marchandises.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B8"
  },
  {
    "id": "x054",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Priorité à droite",
      "Risque de chute de pierres",
      "Passage de cavaliers",
      "Aire de danger aérien"
    ],
    "answerIndex": 3,
    "explanation": "Proximité d'un aérodrome avec survol d'avions à basse altitude.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "A23"
  },
  {
    "id": "x055",
    "question": "Comment réconforter un blessé ?",
    "options": [
      "Le faire marcher",
      "Le secouer pour le garder éveillé",
      "Lui parler et le couvrir",
      "Le laisser seul"
    ],
    "answerIndex": 2,
    "explanation": "Un blessé se refroidit rapidement : le rassurer et le couvrir.",
    "category": "Secourisme",
    "seriesId": "serie2"
  },
  {
    "id": "x056",
    "question": "À quoi sert un panonceau placé sous un panneau ?",
    "options": [
      "À annuler le panneau du dessus",
      "À remplacer le panneau principal",
      "À rendre le panneau facultatif",
      "À préciser la distance, l'étendue ou la catégorie concernée"
    ],
    "answerIndex": 3,
    "explanation": "Le panonceau complète le panneau (distance, étendue, catégorie, risque particulier).",
    "category": "Signalisation",
    "seriesId": "serie2"
  },
  {
    "id": "x057",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Priorité par rapport au sens inverse",
      "Cédez le passage à 150 m",
      "Cédez le passage",
      "Fin de route prioritaire"
    ],
    "answerIndex": 0,
    "explanation": "Dans un passage étroit, vous avez la priorité sur les véhicules venant en sens inverse (flèche blanche).",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "C18"
  },
  {
    "id": "x058",
    "question": "Les sanctions routières sont :",
    "options": [
      "Uniquement financières",
      "Progressives, de l'amende aux peines pénales",
      "Supprimées pour les débutants",
      "Identiques pour toutes les infractions"
    ],
    "answerIndex": 1,
    "explanation": "Amende, immobilisation, fourrière, suspension/annulation, peines pénales.",
    "category": "Sanctions",
    "seriesId": "serie2"
  },
  {
    "id": "x059",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Chaussée rétrécie par la gauche",
      "Annonce de feux tricolores",
      "Passage à niveau sans barrière",
      "Passage d'animaux sauvages"
    ],
    "answerIndex": 1,
    "explanation": "Des feux pourraient vous surprendre : soyez prêt à vous arrêter.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "A17"
  },
  {
    "id": "x060",
    "question": "Comment mesurer l'intervalle de sécurité ?",
    "options": [
      "En comptant « un, deux » entre le passage d'un repère par le véhicule de devant et par le vôtre",
      "On ne peut pas le mesurer",
      "En regardant le compteur",
      "En mesurant en mètres à l'œil"
    ],
    "answerIndex": 0,
    "explanation": "Méthode pratique du repère fixe.",
    "category": "Vitesse et distances",
    "seriesId": "serie2"
  },
  {
    "id": "x061",
    "question": "La carte grise est aussi appelée :",
    "options": [
      "Permis de conduire",
      "Certificat de visite technique",
      "Certificat d'immatriculation",
      "Attestation d'assurance"
    ],
    "answerIndex": 2,
    "explanation": "Carte grise = certificat d'immatriculation.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie2"
  },
  {
    "id": "x062",
    "question": "Au sommet d'une côte sans visibilité, l'arrêt est :",
    "options": [
      "Interdit",
      "Autorisé",
      "Autorisé 1 minute",
      "Autorisé hors agglomération"
    ],
    "answerIndex": 0,
    "explanation": "Interdit par sécurité.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie2"
  },
  {
    "id": "x063",
    "question": "Quel article interdit de tenir un téléphone mobile en conduisant ?",
    "options": [
      "L'article 13",
      "L'article 117",
      "L'article 15",
      "L'article 14"
    ],
    "answerIndex": 2,
    "explanation": "Article 15 : interdiction de tenir un téléphone ou de consulter un écran vidéo en conduisant.",
    "category": "Loi 2026-18",
    "seriesId": "serie2"
  },
  {
    "id": "x064",
    "question": "À quelle distance environ un panneau de danger est-il placé avant le danger hors agglomération ?",
    "options": [
      "15 m",
      "50 m",
      "1 000 m",
      "150 m"
    ],
    "answerIndex": 3,
    "explanation": "Hors agglomération, il est placé environ 150 m avant, car la vitesse est plus élevée.",
    "category": "Signalisation",
    "seriesId": "serie2"
  },
  {
    "id": "x065",
    "question": "La ceinture de sécurité doit être attachée :",
    "options": [
      "Seulement la nuit",
      "À l'avant comme à l'arrière",
      "Seulement à l'avant",
      "Seulement hors agglomération"
    ],
    "answerIndex": 1,
    "explanation": "Obligatoire à toutes les places équipées.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie2"
  },
  {
    "id": "x066",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Débouché de cyclistes",
      "Traversée de voies de tramway",
      "Risque de chute de pierres",
      "Pont mobile"
    ],
    "answerIndex": 0,
    "explanation": "Des cyclistes ou cyclomotoristes peuvent déboucher de droite ou de gauche.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "A21"
  },
  {
    "id": "x067",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Accès interdit aux motocyclettes",
      "Accès interdit aux cycles",
      "Limitation de charge par essieu (2,5 t)",
      "Entrée d'une zone 30"
    ],
    "answerIndex": 1,
    "explanation": "Les cycles ne peuvent pas emprunter cette voie.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B9b"
  },
  {
    "id": "x068",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Limitation de largeur (2,5 m)",
      "Accès interdit aux piétons",
      "Arrêt au poste de police",
      "Limitation de tonnage (5,5 t)"
    ],
    "answerIndex": 2,
    "explanation": "Arrêt obligatoire au poste de police.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B5b"
  },
  {
    "id": "x069",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Limitation de hauteur (3,5 m)",
      "Arrêt au poste de police",
      "Fin d'interdiction d'usage du klaxon",
      "Interdiction de faire demi-tour"
    ],
    "answerIndex": 3,
    "explanation": "Demi-tour interdit jusqu'à la prochaine intersection.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B2c"
  },
  {
    "id": "x070",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Cédez le passage au sens inverse",
      "Priorité par rapport au sens inverse",
      "STOP à 150 m",
      "Carrefour à sens giratoire"
    ],
    "answerIndex": 0,
    "explanation": "Passage étroit : vous devez céder le passage aux véhicules arrivant en face.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B15"
  },
  {
    "id": "x071",
    "question": "Au « Cédez le passage », un véhicule arrive sur la route croisée. Vous :",
    "options": [
      "Klaxonnez pour le prévenir",
      "Le laissez passer",
      "Accélérez",
      "Passez avant lui"
    ],
    "answerIndex": 1,
    "explanation": "Vous ne devez jamais obliger un véhicule prioritaire à freiner.",
    "category": "Priorités",
    "seriesId": "serie2"
  },
  {
    "id": "x072",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Sortie de zone 30",
      "Fin de toutes les interdictions",
      "Limitation de largeur (2,5 m)",
      "Entrée d'une zone 30"
    ],
    "answerIndex": 3,
    "explanation": "Entrée d'une zone où la vitesse maximale est limitée à 30 km/h.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B30"
  },
  {
    "id": "x073",
    "question": "Dépasser en forçant le véhicule dépassé à ralentir est :",
    "options": [
      "Autorisé hors agglomération",
      "Interdit",
      "Toléré sur route droite",
      "Autorisé de jour"
    ],
    "answerIndex": 1,
    "explanation": "On ne doit jamais forcer le dépassé à ralentir.",
    "category": "Dépassement",
    "seriesId": "serie2"
  },
  {
    "id": "x074",
    "question": "Peut-on tourner à droite au feu rouge ?",
    "options": [
      "Non, sauf flèche autorisante",
      "Oui, la nuit",
      "Oui, toujours",
      "Oui, si personne ne vient"
    ],
    "answerIndex": 0,
    "explanation": "Le virage à droite est interdit au rouge sauf flèche autorisante.",
    "category": "Feux tricolores",
    "seriesId": "serie2"
  },
  {
    "id": "x075",
    "question": "Quand la priorité à droite s'applique-t-elle ?",
    "options": [
      "En l'absence de signalisation ou avec un feu orange clignotant",
      "Jamais en ville",
      "Uniquement hors agglomération",
      "Uniquement la nuit"
    ],
    "answerIndex": 0,
    "explanation": "C'est la règle par défaut quand rien d'autre ne régit le carrefour.",
    "category": "Priorités",
    "seriesId": "serie2"
  },
  {
    "id": "x076",
    "question": "Quelle institution a adopté la loi n° 2026-18 le 26 octobre 2026 ?",
    "options": [
      "La Cour constitutionnelle",
      "L'Assemblée nationale",
      "Les auto-écoles réunies",
      "L'ANaTT"
    ],
    "answerIndex": 1,
    "explanation": "La loi a été adoptée par l'Assemblée nationale avant d'être promulguée.",
    "category": "Loi 2026-18",
    "seriesId": "serie2"
  },
  {
    "id": "x077",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Accès interdit aux motocyclettes",
      "Accès interdit aux piétons",
      "Sens interdit",
      "Accès interdit aux véhicules de marchandises"
    ],
    "answerIndex": 1,
    "explanation": "Les piétons ne peuvent pas emprunter cette voie.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "B9a"
  },
  {
    "id": "x078",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Descente dangereuse",
      "Dos d’âne",
      "Passage à niveau sans barrière",
      "Aire de danger aérien"
    ],
    "answerIndex": 1,
    "explanation": "Bosse sur la chaussée (le cassis est un creux). Adaptez la vitesse pour éviter les à-coups.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "A2a"
  },
  {
    "id": "x079",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Sortie d'une zone de rencontre",
      "Stationnement payant",
      "Station de taxis",
      "Passage piéton"
    ],
    "answerIndex": 1,
    "explanation": "Le stationnement est payant à cet endroit.",
    "category": "Signalisation",
    "seriesId": "serie2",
    "signCode": "C1c"
  },
  {
    "id": "x080",
    "question": "Le feu est vert mais un agent vous fait signe de vous arrêter. Vous :",
    "options": [
      "Obéissez à l'agent et vous arrêtez",
      "Passez, le feu est vert",
      "Ralentissez seulement",
      "Klaxonnez"
    ],
    "answerIndex": 0,
    "explanation": "Les gestes de l'agent annulent feux et panneaux.",
    "category": "Priorités",
    "seriesId": "serie2"
  },
  {
    "id": "x081",
    "question": "Les feux sont en panne. Que devez-vous respecter ?",
    "options": [
      "Les panneaux en place ou la priorité à droite",
      "La règle du plus rapide",
      "Rien, tout est permis",
      "Uniquement les feux piétons"
    ],
    "answerIndex": 0,
    "explanation": "Feux hors service : panneaux, sinon priorité à droite.",
    "category": "Feux tricolores",
    "seriesId": "serie2"
  },
  {
    "id": "x082",
    "question": "Comment se comporter lors d'un contrôle routier ?",
    "options": [
      "En partant dès que l'agent s'éloigne",
      "En s'énervant",
      "En refusant de s'arrêter",
      "Avec courtoisie, en présentant les papiers demandés"
    ],
    "answerIndex": 3,
    "explanation": "Courtoisie, papiers présentés, refus de toute corruption.",
    "category": "Sanctions",
    "seriesId": "serie2"
  },
  {
    "id": "x083",
    "question": "Sous la pluie, que faire de votre vitesse ?",
    "options": [
      "L'augmenter pour sortir vite de la pluie",
      "La maintenir au maximum autorisé",
      "La réduire, car les limites sont des maximums",
      "Rouler au milieu de la chaussée"
    ],
    "answerIndex": 2,
    "explanation": "Sur chaussée glissante, la distance de freinage est multipliée par deux.",
    "category": "Vitesse et distances",
    "seriesId": "serie2"
  },
  {
    "id": "x084",
    "question": "Un blessé a soif. Vous :",
    "options": [
      "Lui donnez un jus sucré",
      "Lui faites boire de l'alcool",
      "Ne lui donnez ni à boire ni à manger",
      "Lui donnez de l'eau"
    ],
    "answerIndex": 2,
    "explanation": "Ne jamais donner à boire ou à manger à un blessé.",
    "category": "Secourisme",
    "seriesId": "serie2"
  },
  {
    "id": "x085",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Station de taxis",
      "Sens unique",
      "Entrée d'aire piétonne",
      "Passage piéton"
    ],
    "answerIndex": 0,
    "explanation": "Arrêt et stationnement réservés aux taxis en service.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "C5"
  },
  {
    "id": "x086",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Chantier / travaux",
      "Chaussée particulièrement glissante",
      "Dos d’âne",
      "Passage à niveau avec barrières"
    ],
    "answerIndex": 3,
    "explanation": "Passage à niveau muni de barrières à fonctionnement manuel lors du passage des trains.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "A7"
  },
  {
    "id": "x087",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Passage d'animaux sauvages",
      "Dos d’âne",
      "Descente dangereuse",
      "Chaussée rétrécie par la gauche"
    ],
    "answerIndex": 0,
    "explanation": "Zone exposée au passage d'animaux sauvages, surtout à l'aube et au crépuscule.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "A15b"
  },
  {
    "id": "x088",
    "question": "Vous êtes dépassé. Quelle attitude adopter ?",
    "options": [
      "Accélérer pour ne pas être dépassé",
      "Garder votre allure et serrer à droite",
      "Freiner brusquement",
      "Vous déporter à gauche"
    ],
    "answerIndex": 1,
    "explanation": "Le conducteur dépassé ne doit jamais accélérer.",
    "category": "Dépassement",
    "seriesId": "serie3"
  },
  {
    "id": "x089",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Cédez le passage à 150 m",
      "Carrefour à sens giratoire",
      "Cédez le passage au sens inverse",
      "Priorité par rapport au sens inverse"
    ],
    "answerIndex": 0,
    "explanation": "Signal avancé annonçant un panneau Cédez-le-passage à 150 mètres.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "AB3b"
  },
  {
    "id": "x090",
    "question": "À quelle distance en amont d'un passage piéton l'arrêt est-il interdit ?",
    "options": [
      "20 m",
      "5 m",
      "50 m",
      "1 m"
    ],
    "answerIndex": 1,
    "explanation": "Interdit à moins de 5 m en amont.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie3"
  },
  {
    "id": "x091",
    "question": "Se garer devant une bouche d'incendie est :",
    "options": [
      "Autorisé 5 minutes",
      "Interdit",
      "Autorisé de jour",
      "Autorisé si le moteur tourne"
    ],
    "answerIndex": 1,
    "explanation": "Les bouches d'incendie doivent rester accessibles.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie3"
  },
  {
    "id": "x092",
    "question": "Une flèche verte vers la gauche est allumée. Vous pouvez :",
    "options": [
      "Tourner à gauche en cédant aux piétons et véhicules qui traversent",
      "Faire demi-tour sans regarder",
      "Tourner à droite",
      "Aller tout droit"
    ],
    "answerIndex": 0,
    "explanation": "Seule la direction de la flèche est autorisée.",
    "category": "Feux tricolores",
    "seriesId": "serie3"
  },
  {
    "id": "x093",
    "question": "Quel dispositif la loi instaure-t-elle pour suivre les infractions des conducteurs ?",
    "options": [
      "Le permis à vie sans contrôle",
      "Un seul conducteur autorisé par véhicule",
      "Le permis à points",
      "L'interdiction de conduire la nuit"
    ],
    "answerIndex": 2,
    "explanation": "La loi instaure le permis à points.",
    "category": "Loi 2026-18",
    "seriesId": "serie3"
  },
  {
    "id": "x094",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Risque de bouchon",
      "Projection de gravillons",
      "Travaux",
      "Chaussée glissante (temporaire)"
    ],
    "answerIndex": 3,
    "explanation": "Signalisation temporaire annonçant une chaussée rendue glissante par des travaux.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "AK4"
  },
  {
    "id": "x095",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Tout droit ou à droite obligatoire",
      "Direction obligatoire à la prochaine intersection : à droite",
      "Direction obligatoire à droite",
      "Tout droit ou à gauche obligatoire"
    ],
    "answerIndex": 3,
    "explanation": "Seules les directions tout droit et à gauche sont autorisées à la prochaine intersection.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B21d2"
  },
  {
    "id": "x096",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Entrée d'une zone de rencontre",
      "Impasse",
      "Station de taxis",
      "Passage piéton"
    ],
    "answerIndex": 1,
    "explanation": "Rue sans issue.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "C13a"
  },
  {
    "id": "x097",
    "question": "Quand peut-on raccrocher après l'appel d'urgence ?",
    "options": [
      "Dès que vous avez donné l'adresse",
      "Dès que quelqu'un arrive",
      "Immédiatement",
      "Quand l'opérateur vous y autorise"
    ],
    "answerIndex": 3,
    "explanation": "Ne jamais raccrocher avant l'autorisation de l'opérateur.",
    "category": "Secourisme",
    "seriesId": "serie3"
  },
  {
    "id": "x098",
    "question": "Un camion met son clignotant gauche avant un carrefour. Vous :",
    "options": [
      "Le dépassez vite",
      "Le dépassez par la droite",
      "Ne le dépassez pas",
      "Accélérez pour passer devant"
    ],
    "answerIndex": 2,
    "explanation": "Ne jamais dépasser un véhicule qui s'apprête à tourner à gauche.",
    "category": "Dépassement",
    "seriesId": "serie3"
  },
  {
    "id": "x099",
    "question": "Sous la pluie ou la nuit, l'intervalle de sécurité conseillé est de :",
    "options": [
      "1 seconde",
      "3 à 4 secondes",
      "Aucun intervalle",
      "0,5 seconde"
    ],
    "answerIndex": 1,
    "explanation": "On augmente l'intervalle sous la pluie, la nuit ou derrière un poids lourd.",
    "category": "Vitesse et distances",
    "seriesId": "serie3"
  },
  {
    "id": "x100",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Fin d'interdiction d'usage du klaxon",
      "Fin de limitation de vitesse",
      "Dépassement interdit",
      "Arrêt au poste de police"
    ],
    "answerIndex": 0,
    "explanation": "Met fin à l'interdiction d'utiliser l'avertisseur sonore.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B35"
  },
  {
    "id": "x101",
    "question": "Peut-on fumer près des véhicules accidentés ?",
    "options": [
      "Oui, pour se calmer",
      "Oui, à 1 m",
      "Non, risque d'incendie",
      "Oui, de jour"
    ],
    "answerIndex": 2,
    "explanation": "Interdire de fumer près des véhicules.",
    "category": "Secourisme",
    "seriesId": "serie3"
  },
  {
    "id": "x102",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Priorité à droite",
      "Chaussée rétrécie par la droite",
      "Dos d’âne",
      "Chaussée rétrécie"
    ],
    "answerIndex": 3,
    "explanation": "La largeur de la chaussée diminue des deux côtés. Adaptez votre vitesse et gardez vos distances.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "A3"
  },
  {
    "id": "x103",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Sortie de zone 30",
      "Limitation de charge par essieu (2,5 t)",
      "Interdiction de tourner à gauche",
      "Entrée d'une zone 30"
    ],
    "answerIndex": 0,
    "explanation": "Fin de la zone limitée à 30 km/h.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B51"
  },
  {
    "id": "x104",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Accès interdit aux autobus",
      "Stationnement interdit",
      "Usage du klaxon interdit",
      "Circulation interdite à tout véhicule"
    ],
    "answerIndex": 1,
    "explanation": "Fond bleu, une barre rouge : le stationnement est interdit, l’arrêt reste possible.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B6a1"
  },
  {
    "id": "x105",
    "question": "Quelle profondeur minimale de sculptures doivent avoir les pneus ?",
    "options": [
      "1,6 mm",
      "Aucune exigence",
      "0,2 mm",
      "5 mm"
    ],
    "answerIndex": 0,
    "explanation": "Sculptures d'au moins 1,6 mm.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie3"
  },
  {
    "id": "x106",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Stationnement payant",
      "Emplacement d'arrêt d'urgence",
      "Passage piéton",
      "Sens unique"
    ],
    "answerIndex": 1,
    "explanation": "Zone aménagée sur l'accotement exclusivement pour les pannes ou urgences.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "C8"
  },
  {
    "id": "x107",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Limitation de charge par essieu (2,5 t)",
      "Entrée d'une zone 30",
      "Limitation de tonnage (5,5 t)",
      "Accès interdit aux véhicules à traction animale"
    ],
    "answerIndex": 0,
    "explanation": "Interdit aux véhicules pesant plus de 2,5 tonnes sur un essieu.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B13a"
  },
  {
    "id": "x108",
    "question": "Parmi ces usagers, lequel est toujours prioritaire ?",
    "options": [
      "Un véhicule d'urgence avec sirène et gyrophare",
      "Un véhicule venant de votre gauche",
      "Un taxi",
      "Un camion chargé"
    ],
    "answerIndex": 0,
    "explanation": "Véhicules d'urgence et piétons engagés sont toujours prioritaires.",
    "category": "Priorités",
    "seriesId": "serie3"
  },
  {
    "id": "x109",
    "question": "Combien d'articles compte la loi n° 2026-18 ?",
    "options": [
      "98",
      "200",
      "56",
      "122"
    ],
    "answerIndex": 3,
    "explanation": "La loi n° 2026-18 compte 122 articles.",
    "category": "Loi 2026-18",
    "seriesId": "serie3"
  },
  {
    "id": "x110",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Fin de route prioritaire",
      "Carrefour à sens giratoire",
      "STOP à 150 m",
      "STOP — arrêt obligatoire"
    ],
    "answerIndex": 1,
    "explanation": "Annonce un giratoire où les véhicules déjà engagés sur l'anneau sont prioritaires.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "AB25"
  },
  {
    "id": "x111",
    "question": "Conduire sans visite technique à jour est :",
    "options": [
      "Une obligation supprimée par la loi",
      "Un simple conseil de prudence",
      "Sans aucune sanction",
      "Un des comportements listés comme délit routier"
    ],
    "answerIndex": 3,
    "explanation": "Conduite sans permis, sans assurance valide ou sans visite technique à jour : délits listés.",
    "category": "Loi 2026-18",
    "seriesId": "serie3"
  },
  {
    "id": "x112",
    "question": "À partir de quel taux d'alcool dans l'air expiré la conduite est-elle un délit ?",
    "options": [
      "0,40 mg/L",
      "0,20 mg/L",
      "0,10 mg/L",
      "1,00 mg/L"
    ],
    "answerIndex": 0,
    "explanation": "0,8 g/L de sang correspond à 0,40 mg/L d'air expiré.",
    "category": "Loi 2026-18",
    "seriesId": "serie3"
  },
  {
    "id": "x113",
    "question": "Un conducteur circulant sans permis réglementaire s'expose à :",
    "options": [
      "Une réduction de la vitesse autorisée",
      "Un simple rappel verbal",
      "La mise en fourrière et à des poursuites",
      "Rien si le véhicule est assuré"
    ],
    "answerIndex": 2,
    "explanation": "Conduite sans permis : fourrière et délit routier.",
    "category": "Sanctions",
    "seriesId": "serie3"
  },
  {
    "id": "x114",
    "question": "À 50 km/h, la distance de réaction d'environ 1 seconde est de :",
    "options": [
      "Environ 28 m",
      "Environ 14 m",
      "Environ 5 m",
      "Environ 50 m"
    ],
    "answerIndex": 1,
    "explanation": "14 m à 50 km/h ; 25 m à 90 km/h.",
    "category": "Vitesse et distances",
    "seriesId": "serie3"
  },
  {
    "id": "x115",
    "question": "Avant de descendre du véhicule après un accident, que faut-il faire ?",
    "options": [
      "Courir vers les blessés",
      "Enfiler le gilet réfléchissant et surveiller la circulation",
      "Allumer une cigarette",
      "Klaxonner longuement"
    ],
    "answerIndex": 1,
    "explanation": "Protéger d'abord : gilet réfléchissant et surveillance de la circulation.",
    "category": "Secourisme",
    "seriesId": "serie3"
  },
  {
    "id": "x116",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Usage du klaxon interdit",
      "Accès interdit à tous les véhicules",
      "Accès interdit aux cyclomoteurs",
      "Limitation de largeur (2,5 m)"
    ],
    "answerIndex": 2,
    "explanation": "Accès interdit aux deux-roues motorisés légers (≤ 50 cm³).",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B9g"
  },
  {
    "id": "x117",
    "question": "Un agent vous propose un « arrangement » pour éviter l'amende. Vous :",
    "options": [
      "Payez en espèces sans reçu",
      "Acceptez pour gagner du temps",
      "Refusez et demandez un reçu réglementaire",
      "Négociez le montant"
    ],
    "answerIndex": 2,
    "explanation": "Refusez toute corruption et exigez un reçu officiel.",
    "category": "Sanctions",
    "seriesId": "serie3"
  },
  {
    "id": "x118",
    "question": "Lors d'un contrôle routier, que faites-vous du moteur et de vos mains ?",
    "options": [
      "Vous coupez le moteur et gardez les mains visibles",
      "Vous démarrez dès que l'agent s'approche",
      "Vous cachez vos mains",
      "Vous laissez le moteur tourner et sortez vite"
    ],
    "answerIndex": 0,
    "explanation": "Attitude réglementaire lors d'un contrôle.",
    "category": "Sanctions",
    "seriesId": "serie3"
  },
  {
    "id": "x119",
    "question": "Dans quel cas un véhicule peut-il être immobilisé ?",
    "options": [
      "Il est de couleur sombre",
      "Il est garé à droite",
      "Pneus lisses, freins ou éclairage défectueux",
      "Il est neuf"
    ],
    "answerIndex": 2,
    "explanation": "Immobilisation : véhicule dangereux ou conducteur non en règle.",
    "category": "Sanctions",
    "seriesId": "serie3"
  },
  {
    "id": "x120",
    "question": "La distance de réaction correspond à :",
    "options": [
      "La distance de freinage seule",
      "La distance de visibilité",
      "La distance parcourue pendant environ 1 seconde avant que le freinage commence",
      "La distance entre deux voitures"
    ],
    "answerIndex": 2,
    "explanation": "Distance d'arrêt = distance de réaction + distance de freinage.",
    "category": "Vitesse et distances",
    "seriesId": "serie3"
  },
  {
    "id": "x121",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Direction obligatoire à la prochaine intersection : à droite",
      "Tout droit ou à droite obligatoire",
      "Contournement obligatoire par la gauche",
      "Chemin obligatoire pour piétons"
    ],
    "answerIndex": 1,
    "explanation": "Seules les directions tout droit et à droite sont autorisées à la prochaine intersection.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B21d1"
  },
  {
    "id": "x122",
    "question": "Quel article impose le port du casque aux conducteurs et passagers de deux-roues motorisés ?",
    "options": [
      "L'article 21",
      "L'article 15",
      "L'article 13",
      "L'article 14"
    ],
    "answerIndex": 2,
    "explanation": "Article 13 : casque obligatoire pour le conducteur et les passagers de deux-roues motorisés.",
    "category": "Loi 2026-18",
    "seriesId": "serie3"
  },
  {
    "id": "x123",
    "question": "Un piéton s'apprête à traverser sur un passage piéton. Vous devez :",
    "options": [
      "Klaxonner pour qu'il se hâte",
      "Accélérer pour passer avant lui",
      "Lui céder le passage",
      "Passer si vous avez de l'avance"
    ],
    "answerIndex": 2,
    "explanation": "Tout piéton engagé ou manifestant l'intention de traverser est prioritaire.",
    "category": "Priorités",
    "seriesId": "serie3"
  },
  {
    "id": "x124",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Sortie de zone 30",
      "Limitation de charge par essieu (2,5 t)",
      "Stationnement interdit",
      "Interdiction de tourner à gauche"
    ],
    "answerIndex": 3,
    "explanation": "Il est interdit de tourner à gauche à la prochaine intersection.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B2a"
  },
  {
    "id": "x125",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Travaux",
      "Risque de bouchon",
      "Projection de gravillons",
      "Accident"
    ],
    "answerIndex": 1,
    "explanation": "Annonce un ralentissement ou une file de véhicules à l'arrêt : allumez les feux de détresse si nécessaire.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "AK30"
  },
  {
    "id": "x126",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Sortie de zone 30",
      "Limitation de tonnage (5,5 t)",
      "Dépassement interdit aux poids lourds (> 3,5 t)",
      "Fin de toutes les interdictions"
    ],
    "answerIndex": 2,
    "explanation": "Interdit aux véhicules de transport de marchandises > 3,5 t de dépasser.",
    "category": "Signalisation",
    "seriesId": "serie3",
    "signCode": "B3a"
  },
  {
    "id": "x127",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Stationnement autorisé",
      "Impasse",
      "Entrée d'aire piétonne",
      "Entrée d'une zone de rencontre"
    ],
    "answerIndex": 3,
    "explanation": "Zone partagée où les piétons sont prioritaires et la vitesse est limitée à 20 km/h.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B52"
  },
  {
    "id": "x128",
    "question": "Quelle distance latérale minimale laisser en ville pour dépasser un deux-roues ?",
    "options": [
      "50 cm",
      "10 cm",
      "1 m",
      "3 m"
    ],
    "answerIndex": 2,
    "explanation": "1 m en ville, 1,50 m hors agglomération.",
    "category": "Dépassement",
    "seriesId": "serie4"
  },
  {
    "id": "x129",
    "question": "Un triangle pointe en bas signifie :",
    "options": [
      "Cédez le passage",
      "Route prioritaire",
      "Danger",
      "STOP"
    ],
    "answerIndex": 0,
    "explanation": "Triangle pointe en bas = cédez le passage.",
    "category": "Signalisation",
    "seriesId": "serie4"
  },
  {
    "id": "x130",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Allumez vos feux (obligation)",
      "Direction obligatoire à la prochaine intersection : à droite",
      "Contournement obligatoire par la gauche",
      "À droite ou à gauche obligatoire"
    ],
    "answerIndex": 0,
    "explanation": "Obligation d'allumer les feux de croisement (tunnel, zone sombre).",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B29"
  },
  {
    "id": "x131",
    "question": "À l'approche d'un passage piéton, le dépassement est :",
    "options": [
      "Interdit",
      "Autorisé si les piétons sont loin",
      "Autorisé à basse vitesse",
      "Autorisé"
    ],
    "answerIndex": 0,
    "explanation": "Dépassement interdit à l'approche d'un carrefour ou d'un passage piéton.",
    "category": "Dépassement",
    "seriesId": "serie4"
  },
  {
    "id": "x132",
    "question": "Que faut-il préciser en alertant les secours ?",
    "options": [
      "Uniquement votre nom",
      "Votre profession",
      "La localisation exacte, le nombre de blessés et les risques",
      "La marque des véhicules"
    ],
    "answerIndex": 2,
    "explanation": "Localisation, nombre de véhicules et blessés, risques (fuite de carburant).",
    "category": "Secourisme",
    "seriesId": "serie4"
  },
  {
    "id": "x133",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Arrêt au poste de douane",
      "Arrêt et stationnement interdits",
      "Accès interdit aux véhicules de marchandises",
      "Sortie de zone 30"
    ],
    "answerIndex": 0,
    "explanation": "Arrêt obligatoire au poste de douane.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B4"
  },
  {
    "id": "x134",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Débouché sur un quai ou une berge",
      "Passage d'animaux sauvages",
      "Passage à niveau sans barrière",
      "Chaussée rétrécie par la gauche"
    ],
    "answerIndex": 0,
    "explanation": "La route longe ou aboutit directement à un plan d'eau sans protection continue.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A20"
  },
  {
    "id": "x135",
    "question": "Quelles sont les trois causes majeures d'accidents graves ?",
    "options": [
      "L'alcool, la fatigue et le téléphone",
      "La pluie, le soleil et le vent",
      "Les feux, les panneaux et les lignes",
      "Les piétons, les vélos et les motos"
    ],
    "answerIndex": 0,
    "explanation": "Alcool, fatigue et téléphone.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie4"
  },
  {
    "id": "x136",
    "question": "Quelle forme a le panneau STOP ?",
    "options": [
      "Un losange",
      "Un triangle",
      "Un rond",
      "Un octogone"
    ],
    "answerIndex": 3,
    "explanation": "Octogone = STOP.",
    "category": "Signalisation",
    "seriesId": "serie4"
  },
  {
    "id": "x137",
    "question": "Quelle est la règle générale de priorité à une intersection sans signalisation ?",
    "options": [
      "La priorité à gauche",
      "La priorité à droite",
      "Le plus rapide passe",
      "Le plus gros véhicule passe"
    ],
    "answerIndex": 1,
    "explanation": "Sans signalisation, on cède le passage aux véhicules venant de la droite.",
    "category": "Priorités",
    "seriesId": "serie4"
  },
  {
    "id": "x138",
    "question": "Une flèche verte allumée vers la droite autorise :",
    "options": [
      "Le demi-tour",
      "Toutes les directions",
      "Uniquement cette direction, en cédant aux piétons et véhicules qui traversent",
      "Le dépassement"
    ],
    "answerIndex": 2,
    "explanation": "La flèche verte n'autorise que la direction indiquée.",
    "category": "Feux tricolores",
    "seriesId": "serie4"
  },
  {
    "id": "x139",
    "question": "Le défaut d'assurance entraîne notamment :",
    "options": [
      "Rien si le véhicule est ancien",
      "Une réduction d'impôt",
      "La mise en fourrière",
      "Un simple avertissement"
    ],
    "answerIndex": 2,
    "explanation": "Fourrière : défaut d'assurance, stationnement très gênant, conduite sans permis.",
    "category": "Sanctions",
    "seriesId": "serie4"
  },
  {
    "id": "x140",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Tout droit ou à gauche obligatoire",
      "Contournement obligatoire par la gauche",
      "Voie réservée aux transports en commun",
      "Chemin obligatoire pour piétons"
    ],
    "answerIndex": 2,
    "explanation": "Voie réservée aux autobus et services réguliers de transport en commun.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B27a"
  },
  {
    "id": "x141",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Succession de virages (1er à gauche)",
      "Passage à niveau avec barrières",
      "Autres dangers",
      "Chaussée rétrécie"
    ],
    "answerIndex": 0,
    "explanation": "Annonce plusieurs virages rapprochés dont le premier tourne à gauche. Réduisez votre vitesse avant l'entrée.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A1d"
  },
  {
    "id": "x142",
    "question": "Un panneau et un marquage au sol se contredisent. Que suivez-vous ?",
    "options": [
      "Aucun des deux",
      "Celui qui vous arrange",
      "Le marquage au sol",
      "Le panneau"
    ],
    "answerIndex": 3,
    "explanation": "Les panneaux l'emportent sur le marquage au sol.",
    "category": "Signalisation",
    "seriesId": "serie4"
  },
  {
    "id": "x143",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Tout droit ou à gauche obligatoire",
      "Direction obligatoire à droite",
      "Contournement obligatoire par la droite",
      "Direction obligatoire à la prochaine intersection : à droite"
    ],
    "answerIndex": 3,
    "explanation": "À la prochaine intersection, vous devez obligatoirement tourner à droite.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B21c1"
  },
  {
    "id": "x144",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Entrée de zone à stationnement interdit",
      "Accès interdit à tous les véhicules",
      "Accès interdit aux cyclomoteurs",
      "Limitation de hauteur (3,5 m)"
    ],
    "answerIndex": 1,
    "explanation": "Cercle rouge vide : aucun véhicule ne peut passer.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B7b"
  },
  {
    "id": "x145",
    "question": "Peut-on dépasser au sommet d'une côte ?",
    "options": [
      "Non, la visibilité est insuffisante",
      "Oui, hors agglomération",
      "Oui, en accélérant",
      "Oui, avec les feux de détresse"
    ],
    "answerIndex": 0,
    "explanation": "Sommet de côte : dépassement interdit.",
    "category": "Dépassement",
    "seriesId": "serie4"
  },
  {
    "id": "x146",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Vent latéral",
      "Virage à gauche",
      "Passage d'animaux sauvages",
      "Succession de virages"
    ],
    "answerIndex": 0,
    "explanation": "Rafales possibles : tenez bien le volant et anticipez les écarts de trajectoire.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A24"
  },
  {
    "id": "x147",
    "question": "Quelle distance latérale minimale laisser hors agglomération pour dépasser un deux-roues ?",
    "options": [
      "3 m",
      "1,50 m",
      "50 cm",
      "1 m"
    ],
    "answerIndex": 1,
    "explanation": "1,50 m hors agglomération.",
    "category": "Dépassement",
    "seriesId": "serie4"
  },
  {
    "id": "x148",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Passage à niveau avec barrières",
      "Chaussée particulièrement glissante",
      "Pont mobile",
      "Dos d’âne"
    ],
    "answerIndex": 2,
    "explanation": "Annonce un pont mobile susceptible d'être ouvert à la navigation. Préparez-vous à vous arrêter.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A6"
  },
  {
    "id": "x149",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Piste cyclable obligatoire",
      "Chemin obligatoire pour piétons",
      "Allumez vos feux (obligation)",
      "Contournement obligatoire par la droite"
    ],
    "answerIndex": 1,
    "explanation": "Chemin réservé aux piétons ; interdit aux autres usagers.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B22b"
  },
  {
    "id": "x150",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Priorité à droite",
      "Passage à niveau sans barrière",
      "Débouché de cyclistes",
      "Passage d'animaux sauvages"
    ],
    "answerIndex": 1,
    "explanation": "Ralentissez et vérifiez qu’aucun train n’arrive avant de vous engager.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A8"
  },
  {
    "id": "x151",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Priorité à droite",
      "Passage d'animaux",
      "Débouché de cyclistes",
      "Passage de cavaliers"
    ],
    "answerIndex": 3,
    "explanation": "Réduisez votre allure et gardez de la distance avec les chevaux.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A15c"
  },
  {
    "id": "x152",
    "question": "Quelle est la première étape d'un dépassement sûr ?",
    "options": [
      "Accélérer à fond",
      "Contrôler les rétroviseurs",
      "Déboîter",
      "Klaxonner"
    ],
    "answerIndex": 1,
    "explanation": "Les 5 temps : rétroviseurs, clignotant, angle mort, déboîter, se rabattre.",
    "category": "Dépassement",
    "seriesId": "serie4"
  },
  {
    "id": "x153",
    "question": "Après l'arrêt complet à un STOP, que devez-vous faire ?",
    "options": [
      "Passer immédiatement",
      "Accélérer pour dégager le carrefour",
      "Céder le passage à tous les usagers",
      "Klaxonner puis passer"
    ],
    "answerIndex": 2,
    "explanation": "STOP : arrêt absolu à la ligne, puis céder le passage.",
    "category": "Priorités",
    "seriesId": "serie4"
  },
  {
    "id": "x154",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Accès interdit aux cycles",
      "Accès interdit aux véhicules à traction animale",
      "Accès interdit aux piétons",
      "Interdiction de faire demi-tour"
    ],
    "answerIndex": 1,
    "explanation": "Interdit aux charrettes et véhicules tirés par des animaux.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B9c"
  },
  {
    "id": "x155",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Ralentisseur",
      "Virage à gauche",
      "Aire de danger aérien",
      "Passage d'animaux"
    ],
    "answerIndex": 0,
    "explanation": "Surélévation de la chaussée, souvent près des piétons : réduisez votre vitesse.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A2b"
  },
  {
    "id": "x156",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Aire de danger aérien",
      "Passage de cavaliers",
      "Traversée de voies de tramway",
      "Succession de virages (1er à gauche)"
    ],
    "answerIndex": 2,
    "explanation": "Les tramways sont prioritaires : restez vigilant et ralentissez.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A9"
  },
  {
    "id": "x157",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Descente dangereuse",
      "Virage à droite",
      "Risque de chute de pierres",
      "Virage à gauche"
    ],
    "answerIndex": 2,
    "explanation": "Des pierres peuvent tomber ou être déjà sur la chaussée.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A19"
  },
  {
    "id": "x158",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Dépassement interdit aux poids lourds (> 3,5 t)",
      "Arrêt et stationnement interdits",
      "Accès interdit aux autobus",
      "Sens interdit"
    ],
    "answerIndex": 2,
    "explanation": "Accès interdit aux véhicules de transport en commun de personnes.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B9f"
  },
  {
    "id": "x159",
    "question": "Que signifie le feu vert ?",
    "options": [
      "Le passage est interdit aux piétons",
      "Le passage est autorisé si la chaussée est dégagée",
      "Le passage est obligatoire à pleine vitesse",
      "Le feu est en panne"
    ],
    "answerIndex": 1,
    "explanation": "Au vert, on passe après avoir laissé sortir les usagers déjà engagés.",
    "category": "Feux tricolores",
    "seriesId": "serie4"
  },
  {
    "id": "x160",
    "question": "Que faut-il pour un enfant transporté en voiture ?",
    "options": [
      "Rien s'il est petit",
      "Un dispositif de retenue adapté",
      "Le tenir dans les bras",
      "La ceinture de l'adulte sur ses genoux"
    ],
    "answerIndex": 1,
    "explanation": "Des dispositifs de retenue adaptés sont prévus pour les enfants.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie4"
  },
  {
    "id": "x161",
    "question": "Dans quel article trouve-t-on la liste des délits routiers étudiée dans le cours ?",
    "options": [
      "L'article 117",
      "L'article 21",
      "L'article 13",
      "L'article 5"
    ],
    "answerIndex": 0,
    "explanation": "Les 14 délits routiers sont listés à l'article 117 (extraits dans le cours).",
    "category": "Loi 2026-18",
    "seriesId": "serie4"
  },
  {
    "id": "x162",
    "question": "Le feu est vert mais l'aval du carrefour est saturé. Vous :",
    "options": [
      "Dépassez la file par la gauche",
      "N'entrez pas pour ne pas bloquer le carrefour",
      "Entrez quand même",
      "Klaxonnez"
    ],
    "answerIndex": 1,
    "explanation": "Il est interdit de bloquer le carrefour si l'aval est saturé.",
    "category": "Feux tricolores",
    "seriesId": "serie4"
  },
  {
    "id": "x163",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Chaussée particulièrement glissante",
      "Passage à niveau avec barrières",
      "Débouché de cyclistes",
      "Traversée de voies de tramway"
    ],
    "answerIndex": 0,
    "explanation": "Pluie, verglas, gravillons : allongez les distances et évitez les freinages brusques.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "A4"
  },
  {
    "id": "x164",
    "question": "En pente, comment placer les roues d'un véhicule garé ?",
    "options": [
      "Braquées vers la chaussée",
      "Droites",
      "Peu importe",
      "Braquées vers le trottoir"
    ],
    "answerIndex": 3,
    "explanation": "En pente, on braque les roues vers le trottoir.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie4"
  },
  {
    "id": "x165",
    "question": "Comment l'alcool agit-il sur la conduite ?",
    "options": [
      "Il améliore la concentration",
      "Il allonge le temps de réaction et rétrécit le champ visuel",
      "Il augmente les réflexes",
      "Il n'a d'effet qu'à partir de 3 verres"
    ],
    "answerIndex": 1,
    "explanation": "L'alcool dégrade réaction et vision.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie4"
  },
  {
    "id": "x166",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Limitation de largeur (2,5 m)",
      "Usage du klaxon interdit",
      "Intervalle minimal obligatoire (70 m)",
      "Dépassement interdit aux poids lourds (> 3,5 t)"
    ],
    "answerIndex": 2,
    "explanation": "Interdiction de suivre le véhicule précédent à moins de la distance indiquée.",
    "category": "Signalisation",
    "seriesId": "serie4",
    "signCode": "B17"
  },
  {
    "id": "x167",
    "question": "Quel justificatif exiger après une verbalisation officielle ?",
    "options": [
      "Un message sur le téléphone de l'agent",
      "Aucun",
      "Un reçu réglementaire",
      "Une carte de visite"
    ],
    "answerIndex": 2,
    "explanation": "Le reçu réglementaire prouve la verbalisation officielle.",
    "category": "Sanctions",
    "seriesId": "serie4"
  },
  {
    "id": "x168",
    "question": "En cas de contradiction entre les signaux, lequel passe en premier ?",
    "options": [
      "Le feu tricolore",
      "L'agent de la circulation",
      "Le panneau",
      "Le marquage au sol"
    ],
    "answerIndex": 1,
    "explanation": "Hiérarchie : agent > feux > panneaux > marquage au sol.",
    "category": "Signalisation",
    "seriesId": "serie4"
  },
  {
    "id": "x169",
    "question": "Quel texte la loi n° 2026-18 remplace-t-elle ?",
    "options": [
      "Aucun : c'est le premier code routier",
      "Le texte de 1956",
      "Le texte de 1990",
      "Le texte de 2010"
    ],
    "answerIndex": 1,
    "explanation": "La loi n° 2026-18 remplace le Code de la route de 1956.",
    "category": "Loi 2026-18",
    "seriesId": "serie5"
  },
  {
    "id": "x170",
    "question": "Derrière un poids lourd, il faut :",
    "options": [
      "Augmenter l'intervalle de sécurité",
      "Se coller pour mieux voir",
      "Réduire l'intervalle",
      "Klaxonner"
    ],
    "answerIndex": 0,
    "explanation": "Derrière un poids lourd, on garde 3 à 4 secondes.",
    "category": "Vitesse et distances",
    "seriesId": "serie5"
  },
  {
    "id": "x171",
    "question": "Quel calcul rapide donne la distance de réaction ?",
    "options": [
      "La dizaine de la vitesse multipliée par 3",
      "La vitesse multipliée par 10",
      "La vitesse divisée par 2",
      "La vitesse plus 30"
    ],
    "answerIndex": 0,
    "explanation": "À 50 km/h : 5 × 3 = 15 m environ.",
    "category": "Vitesse et distances",
    "seriesId": "serie5"
  },
  {
    "id": "x172",
    "question": "Un feu tricolore et un panneau se contredisent. Que suivez-vous ?",
    "options": [
      "Le véhicule qui vous précède",
      "Le panneau",
      "Le feu tricolore",
      "Le marquage au sol"
    ],
    "answerIndex": 2,
    "explanation": "Les feux l'emportent sur les panneaux.",
    "category": "Signalisation",
    "seriesId": "serie5"
  },
  {
    "id": "x173",
    "question": "Peut-on dépasser juste avant un tunnel ?",
    "options": [
      "Non",
      "Oui, si on klaxonne",
      "Oui, en agglomération",
      "Oui, toujours"
    ],
    "answerIndex": 0,
    "explanation": "Dépassement interdit avant un tunnel.",
    "category": "Dépassement",
    "seriesId": "serie5"
  },
  {
    "id": "x174",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Route prioritaire",
      "STOP à 150 m",
      "STOP — arrêt obligatoire",
      "Cédez le passage au sens inverse"
    ],
    "answerIndex": 1,
    "explanation": "Signal avancé annonçant un arrêt obligatoire STOP à la distance indiquée.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "AB5"
  },
  {
    "id": "x175",
    "question": "Faut-il mobiliser un membre fracturé ?",
    "options": [
      "Oui, pour le redresser",
      "Oui, pour le masser",
      "Non",
      "Oui, pour le plier"
    ],
    "answerIndex": 2,
    "explanation": "Ne pas mobiliser un membre fracturé.",
    "category": "Secourisme",
    "seriesId": "serie5"
  },
  {
    "id": "x176",
    "question": "Au panneau « Cédez le passage », vous devez :",
    "options": [
      "Vous arrêter systématiquement 3 secondes",
      "Ralentir et laisser passer sans obliger les autres à freiner",
      "Passer en klaxonnant",
      "Accélérer pour passer avant"
    ],
    "answerIndex": 1,
    "explanation": "Cédez le passage : arrêt non obligatoire si la voie est libre, mais jamais de gêne pour les autres.",
    "category": "Priorités",
    "seriesId": "serie5"
  },
  {
    "id": "x177",
    "question": "Les délits routiers de la loi 2026-18 relèvent :",
    "options": [
      "D'un vote du quartier",
      "Uniquement de l'auto-école",
      "Du simple rappel à l'ordre",
      "Du tribunal et du Code pénal"
    ],
    "answerIndex": 3,
    "explanation": "Ils sont jugés par le tribunal et relèvent du Code pénal.",
    "category": "Sanctions",
    "seriesId": "serie5"
  },
  {
    "id": "x178",
    "question": "Comment signaler un véhicule accidenté ?",
    "options": [
      "Feux de détresse et triangle de présignalisation placé à distance",
      "En klaxonnant",
      "Rien, la nuit seulement",
      "En le déplaçant au milieu de la route"
    ],
    "answerIndex": 0,
    "explanation": "Feux de détresse et triangle à distance.",
    "category": "Secourisme",
    "seriesId": "serie5"
  },
  {
    "id": "x179",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Stationnement interdit",
      "Entrée de zone à stationnement interdit",
      "Accès interdit aux véhicules à traction animale",
      "Fin d'interdiction d'usage du klaxon"
    ],
    "answerIndex": 1,
    "explanation": "Le stationnement est interdit dans toute la zone jusqu'au panneau de sortie.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "B6b1"
  },
  {
    "id": "x180",
    "question": "Que permet d'éliminer l'alcool du sang ?",
    "options": [
      "Seulement le temps",
      "Un café fort",
      "Un repas copieux",
      "Une douche froide"
    ],
    "answerIndex": 0,
    "explanation": "Ni café ni douche froide : seul le temps agit.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie5"
  },
  {
    "id": "x181",
    "question": "Que signifie un feu orange clignotant ?",
    "options": [
      "Prudence : respecter les panneaux ou la priorité à droite",
      "Passage interdit",
      "Arrêt obligatoire",
      "Priorité absolue"
    ],
    "answerIndex": 0,
    "explanation": "Le carrefour fonctionne aux panneaux ou à la priorité à droite.",
    "category": "Feux tricolores",
    "seriesId": "serie5"
  },
  {
    "id": "x182",
    "question": "Comment sont fixés les montants des amendes ?",
    "options": [
      "Par accord avec le conducteur",
      "Par les auto-écoles",
      "Par décret en Conseil des ministres",
      "Par chaque agent, au cas par cas"
    ],
    "answerIndex": 2,
    "explanation": "Montants fixés par décret en Conseil des ministres.",
    "category": "Sanctions",
    "seriesId": "serie5"
  },
  {
    "id": "x183",
    "question": "Quand se rabattre après un dépassement ?",
    "options": [
      "Quand le véhicule dépassé apparaît en entier dans le rétroviseur intérieur",
      "Quand il klaxonne",
      "Après 500 m",
      "Dès que vous êtes à sa hauteur"
    ],
    "answerIndex": 0,
    "explanation": "Étape 5 du dépassement.",
    "category": "Dépassement",
    "seriesId": "serie5"
  },
  {
    "id": "x184",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Feux tricolores temporaires",
      "Accident",
      "Chaussée rétrécie (temporaire)",
      "Chaussée glissante (temporaire)"
    ],
    "answerIndex": 1,
    "explanation": "Signale un accident en aval : réduisez fortement votre allure et restez vigilant.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "AK31"
  },
  {
    "id": "x185",
    "question": "Quel est le numéro de la Police-secours au Bénin ?",
    "options": [
      "117",
      "118",
      "15",
      "112"
    ],
    "answerIndex": 0,
    "explanation": "Police-secours : 117.",
    "category": "Secourisme",
    "seriesId": "serie5"
  },
  {
    "id": "x186",
    "question": "Le refus d'obtempérer mettant autrui en danger est :",
    "options": [
      "Autorisé sur route déserte",
      "Sans conséquence",
      "Un délit routier",
      "Un simple oubli"
    ],
    "answerIndex": 2,
    "explanation": "Il fait partie des délits listés.",
    "category": "Sanctions",
    "seriesId": "serie5"
  },
  {
    "id": "x187",
    "question": "Peut-on dépasser dans un virage sans visibilité ?",
    "options": [
      "Oui, de nuit",
      "Oui, en klaxonnant",
      "Oui, si la voie semble libre",
      "Non, jamais"
    ],
    "answerIndex": 3,
    "explanation": "Le dépassement est interdit dans un virage sans visibilité.",
    "category": "Dépassement",
    "seriesId": "serie5"
  },
  {
    "id": "x188",
    "question": "Dans quel cas peut-on franchir un feu orange fixe ?",
    "options": [
      "Si vous êtes pressé",
      "Si le carrefour est vide",
      "Si un freinage brutal risque de provoquer une collision par l'arrière",
      "Dès qu'il est orange"
    ],
    "answerIndex": 2,
    "explanation": "L'orange annonce le rouge : arrêt, sauf impossibilité de freiner en sécurité.",
    "category": "Feux tricolores",
    "seriesId": "serie5"
  },
  {
    "id": "x189",
    "question": "Quels équipements doivent se trouver dans le véhicule ?",
    "options": [
      "Un triangle de présignalisation et un gilet réfléchissant",
      "Une deuxième roue de secours obligatoire",
      "Un parasol",
      "Une radio et une glacière"
    ],
    "answerIndex": 0,
    "explanation": "Triangle et gilet réfléchissant font partie des équipements de sécurité.",
    "category": "Conducteur et véhicule",
    "seriesId": "serie5"
  },
  {
    "id": "x190",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Dos d’âne",
      "Passage d'animaux sauvages",
      "Intersection avec une route prioritaire",
      "Autres dangers"
    ],
    "answerIndex": 3,
    "explanation": "Danger non représenté par un pictogramme ; un panonceau en précise souvent la nature.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "A14"
  },
  {
    "id": "x191",
    "question": "Le véhicule derrière vous a déjà commencé à vous dépasser. Vous :",
    "options": [
      "Accélérez",
      "Déboîtez aussi",
      "Ne déboîtez pas",
      "Freinez à fond"
    ],
    "answerIndex": 2,
    "explanation": "Dépassement interdit si le véhicule qui suit a déjà commencé le sien.",
    "category": "Dépassement",
    "seriesId": "serie5"
  },
  {
    "id": "x192",
    "question": "Peut-on se garer sur un trottoir ?",
    "options": [
      "Oui, toujours",
      "Oui, la nuit",
      "Non, sauf emplacement matérialisé",
      "Oui, si on laisse 1 m"
    ],
    "answerIndex": 2,
    "explanation": "Trottoirs interdits sauf emplacements matérialisés.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie5"
  },
  {
    "id": "x193",
    "question": "Un panneau rond bleu est un panneau :",
    "options": [
      "De fin de route",
      "D'obligation",
      "De danger",
      "D'interdiction"
    ],
    "answerIndex": 1,
    "explanation": "Rond bleu = obligation.",
    "category": "Signalisation",
    "seriesId": "serie5"
  },
  {
    "id": "x194",
    "question": "Dans un virage sans visibilité, le stationnement est :",
    "options": [
      "Autorisé avec les feux de détresse",
      "Autorisé de jour",
      "Autorisé",
      "Interdit"
    ],
    "answerIndex": 3,
    "explanation": "Virages et sommets de côte sans visibilité : interdit.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie5"
  },
  {
    "id": "x195",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Succession de virages",
      "Vent latéral",
      "Aire de danger aérien",
      "Autres dangers"
    ],
    "answerIndex": 0,
    "explanation": "Plusieurs virages d’affilée (le premier à droite ici). Ralentissez ; un panonceau peut donner la longueur de la zone.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "A1c"
  },
  {
    "id": "x196",
    "question": "Charger rapidement un colis en restant au volant est :",
    "options": [
      "Un arrêt",
      "Un dépassement",
      "Un stationnement",
      "Toujours interdit"
    ],
    "answerIndex": 0,
    "explanation": "Arrêt : immobilisation brève, conducteur prêt à déplacer le véhicule.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie5"
  },
  {
    "id": "x197",
    "question": "Peut-on dépasser sur un passage à niveau ?",
    "options": [
      "Oui, de jour",
      "Oui, si le train est loin",
      "Oui, à basse vitesse",
      "Non"
    ],
    "answerIndex": 3,
    "explanation": "Dépassement interdit sur un passage à niveau.",
    "category": "Dépassement",
    "seriesId": "serie5"
  },
  {
    "id": "x198",
    "question": "Dans lequel de ces lieux l'arrêt est-il interdit ?",
    "options": [
      "Devant son domicile hors virage",
      "Sur un pont ou dans un tunnel",
      "Dans un parking",
      "Sur un emplacement matérialisé"
    ],
    "answerIndex": 1,
    "explanation": "Ponts et tunnels : arrêt et stationnement interdits.",
    "category": "Arrêt et stationnement",
    "seriesId": "serie5"
  },
  {
    "id": "x199",
    "question": "Pourquoi ne faut-il pas s'arrêter sur le passage piéton au feu rouge ?",
    "options": [
      "Pour économiser du carburant",
      "Il doit rester libre pour les piétons",
      "Pour mieux voir le feu",
      "Ce n'est pas un problème"
    ],
    "answerIndex": 1,
    "explanation": "On s'arrête derrière la ligne, jamais sur le passage piéton ni sur le sas vélo.",
    "category": "Feux tricolores",
    "seriesId": "serie5"
  },
  {
    "id": "x200",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Contournement obligatoire par la gauche",
      "À droite ou à gauche obligatoire",
      "Vitesse minimale obligatoire (30 km/h)",
      "Allumez vos feux (obligation)"
    ],
    "answerIndex": 1,
    "explanation": "Interdit d'aller tout droit : tournez obligatoirement à droite ou à gauche.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "B21e"
  },
  {
    "id": "x201",
    "question": "Où vous arrêtez-vous au feu rouge ?",
    "options": [
      "Derrière la ligne d'arrêt",
      "Sur le passage piéton",
      "Juste après la ligne pour mieux voir",
      "Au milieu du carrefour"
    ],
    "answerIndex": 0,
    "explanation": "Arrêt total derrière la ligne, jamais sur le passage piéton.",
    "category": "Feux tricolores",
    "seriesId": "serie5"
  },
  {
    "id": "x202",
    "question": "Quel est le premier niveau de l'ordre de priorité aux intersections ?",
    "options": [
      "Les gestes de l'agent de la circulation",
      "Les feux tricolores",
      "La priorité à droite",
      "Les panneaux"
    ],
    "answerIndex": 0,
    "explanation": "Ordre : agent, feux, panneaux, priorité à droite.",
    "category": "Priorités",
    "seriesId": "serie5"
  },
  {
    "id": "x203",
    "question": "Que signifie PLS en secourisme ?",
    "options": [
      "Position Légère de Secours",
      "Position Latérale de Sécurité",
      "Protection Légale des Survivants",
      "Premier Lieu de Sauvetage"
    ],
    "answerIndex": 1,
    "explanation": "On y place un blessé inconscient qui respire normalement.",
    "category": "Secourisme",
    "seriesId": "serie5"
  },
  {
    "id": "x204",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Intervalle minimal obligatoire (70 m)",
      "Accès interdit aux véhicules de marchandises",
      "Arrêt au poste de gendarmerie",
      "Accès interdit aux véhicules à traction animale"
    ],
    "answerIndex": 2,
    "explanation": "Arrêt obligatoire au contrôle de gendarmerie.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "B5a"
  },
  {
    "id": "x205",
    "question": "Quelle est la distance d'arrêt approximative à 50 km/h sur route sèche ?",
    "options": [
      "Environ 8 m",
      "Environ 28 m",
      "Environ 14 m",
      "Environ 70 m"
    ],
    "answerIndex": 1,
    "explanation": "Réaction + freinage : environ 28 m à 50 km/h.",
    "category": "Vitesse et distances",
    "seriesId": "serie5"
  },
  {
    "id": "x206",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Chaussée rétrécie par la droite",
      "Vent latéral",
      "Dos d’âne",
      "Virage à gauche"
    ],
    "answerIndex": 3,
    "explanation": "Un virage à gauche se présente : ralentissez et méfiez-vous des véhicules qui arrivent en sens inverse.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "A1b"
  },
  {
    "id": "x207",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Limitation de tonnage (5,5 t)",
      "Fin de toutes les interdictions",
      "Interdiction de tourner à gauche",
      "Entrée de zone à stationnement interdit"
    ],
    "answerIndex": 1,
    "explanation": "Met fin à toutes les interdictions précédemment signalées (vitesse, dépassement, klaxon…).",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "B31"
  },
  {
    "id": "x208",
    "question": "Aux carrefours urbains, quel danger faut-il surveiller sur votre droite ?",
    "options": [
      "Les feux piétons",
      "Les panneaux publicitaires",
      "Les camions garés",
      "Les motos et vélos qui remontent la file"
    ],
    "answerIndex": 3,
    "explanation": "Les deux-roues qui remontent sur la droite sont une cause majeure d'accidents urbains.",
    "category": "Priorités",
    "seriesId": "serie5"
  },
  {
    "id": "x209",
    "question": "Pour quels véhicules la loi généralise-t-elle l'obligation de permis ?",
    "options": [
      "Les piétons en trottinette",
      "Les deux-roues motorisés",
      "Les charrettes à bras",
      "Les vélos"
    ],
    "answerIndex": 1,
    "explanation": "Le permis devient obligatoire pour les deux-roues motorisés.",
    "category": "Loi 2026-18",
    "seriesId": "serie5"
  },
  {
    "id": "x210",
    "question": "Que signifie ce panneau ?",
    "options": [
      "Direction obligatoire à la prochaine intersection : à gauche",
      "Chaînes à neige obligatoires",
      "Contournement obligatoire par la gauche",
      "Chemin obligatoire pour piétons"
    ],
    "answerIndex": 1,
    "explanation": "Chaînes sur au moins deux roues motrices (zones de montagne).",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "B26"
  },
  {
    "id": "x211",
    "question": "Quel est le nom de ce panneau ?",
    "options": [
      "Entrée d'aire piétonne",
      "Station de taxis",
      "Passage piéton",
      "Sens unique"
    ],
    "answerIndex": 0,
    "explanation": "Zone réservée principalement aux piétons ; circulation motorisée très restreinte.",
    "category": "Signalisation",
    "seriesId": "serie5",
    "signCode": "B54"
  }
];
