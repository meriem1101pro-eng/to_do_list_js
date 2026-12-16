// TP3 · Partie B : la liste de tâches

// Sélection des éléments de la page
const bienvenue = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const nouvelleTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");

// ==========================================
// Étape 6 : Accueillir l'utilisateur
// ==========================================
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username || username.trim() === "") {
  window.location.href = "login.html";
} else {
  bienvenue.textContent = `Bienvenue, ${username} !`;
}

// Tableau des tâches et filtre actif (let car leurs valeurs changent)
let taches = [];
let filtreActif = "toutes";

// ==========================================
// Étape 7 : Charger les tâches avec fetch
// ==========================================
async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");

    if (!reponse.ok) {
      throw new Error("Erreur lors du chargement du fichier.");
    }

    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    message.classList.add("erreur");
    message.textContent = "Impossible de charger les tâches.";
  } finally {
    chargement.hidden = true;
  }
}

// ==========================================
// Étape 8, 11 & 12 : Afficher, compter et filtrer les tâches
// ==========================================
function afficherTaches() {
  liste.innerHTML = "";

  // Étape 12 : garder uniquement les tâches selon le filtre actif
  const tachesAffichees = taches.filter(tache => {
    if (filtreActif === "afaire") {
      return !tache.terminee;
    }
    if (filtreActif === "terminees") {
      return tache.terminee;
    }
    return true;
  });

  // Étape 8 : créer un <li> pour chaque tâche
  tachesAffichees.forEach(tache => {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = tache.terminee;
    checkbox.dataset.index = taches.indexOf(tache);

    const span = document.createElement("span");
    span.textContent = tache.texte;

    if (tache.terminee) {
      li.classList.add("terminee");
    }

    li.appendChild(checkbox);
    li.appendChild(span);
    liste.appendChild(li);
  });

  // Étape 11 : compter les tâches terminées avec reduce
  const nbTerminees = taches.reduce((total, t) => (t.terminee ? total + 1 : total), 0);
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

// ==========================================
// Étape 9 : Ajouter une tâche
// ==========================================
formTache.addEventListener("submit", e => {
  e.preventDefault();

  const texte = nouvelleTache.value.trim();

  // Ne rien faire si le champ est vide
  if (texte === "") {
    return;
  }

  // Vérifier si la tâche existe déjà (sans tenir compte des majuscules/minuscules)
  const existeDeja = taches.find(t => t.texte.toUpperCase() === texte.toUpperCase());

  if (existeDeja) {
    message.classList.add("erreur");
    message.textContent = "Cette tâche existe déjà.";
    return;
  }

  // Ajouter la nouvelle tâche
  taches.push({ texte: texte, terminee: false });
  nouvelleTache.value = "";
  afficherTaches();

  message.classList.remove("erreur");
  message.textContent = "Tâche ajoutée ✔";

  setTimeout(() => {
    if (message.textContent === "Tâche ajoutée ✔") {
      message.textContent = "";
    }
  }, 2000);
});

// ==========================================
// Étape 10 : Cocher une tâche (délégation d'événement)
// ==========================================
liste.addEventListener("change", e => {
  if (e.target.type === "checkbox") {
    const index = Number(e.target.dataset.index);
    taches[index].terminee = e.target.checked;
    afficherTaches();
  }
});

// ==========================================
// Étape 12 : Filtrer les tâches
// ==========================================
boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    filtreActif = bouton.dataset.filtre;

    // Déplacer la classe "actif" sur le bouton cliqué
    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");

    afficherTaches();
  });
});

// Lancer le chargement au démarrage si l'utilisateur est connecté
if (username && username.trim() !== "") {
  chargerTaches();
}
