const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const cors = require("cors");

require("dotenv").config();

const { connectDB } = require("./config");
const User = require("./models/User");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 30
    }
  })
);

app.post("/api/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, username, password, confirmPassword } = req.body;

    if (!firstName || !lastName || !email || !username || !password || !confirmPassword) {
      return res.status(400).json({
        message: "Tous les champs sont requis"
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Les mots de passe ne correspondent pas"
      });
    }

    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      return res.status(409).json({
        message: "Nom d'utilisateur déjà existant"
      });
    }

    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(409).json({
        message: "Email déjà utilisé"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      firstName,
      lastName,
      email,
      username,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "Compte créé avec succès"
    });
  } catch (error) {
    console.error("ERREUR SIGNUP :", error);

    return res.status(500).json({
      message: "Erreur Serveur",
      error: error.message
    });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Nom d'utilisateur et mot de passe requis"
      });
    }

    const check = await User.findOne({ username });

    if (!check) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, check.password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Mot de passe incorrect"
      });
    }

    req.session.user = {
      id: check._id,
      username: check.username
    };

    return res.status(200).json({
      message: "Connexion réussie",
      user: req.session.user
    });
  } catch (error) {
    console.error("ERREUR LOGIN :", error);

    return res.status(500).json({
      message: "Erreur serveur",
      error: error.message
    });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Erreur lors de la déconnexion"
      });
    }

    return res.status(200).json({
      message: "Déconnexion réussie"
    });
  });
});

app.get("/api/me", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({
      message: "Non authentifié"
    });
  }

  return res.status(200).json({
    user: req.session.user
  });
});

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error("Erreur du démarrage du serveur :", error);
  }
}

startServer();