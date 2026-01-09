const express = require("express");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT || 3306),

  waitForConnections: true,
  connectionLimit: 100,
  queueLimit: 0,
};

const pool = mysql.createPool(dbConfig);

// --------------------
// GET all sports
// --------------------
app.get("/allsport", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM Sport");
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server cannot fetch all the sport" });
  }
});

// --------------------
// GET sport by ID
// --------------------
app.get("/allsport/:idSport", async (req, res) => {
  const { idSport } = req.params;

  try {
    const [rows] = await pool.execute(
      "SELECT * FROM Sport WHERE idSport = ?",
      [idSport]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Could not find the sport" });
    }

    return res.json(rows[0]); // return single sport object
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server cannot fetch sport " + idSport });
  }
});

// --------------------
// POST add sport
// Body: { "SportName": "...", "SportImage": "..." }
// --------------------
app.post("/AddSport", async (req, res) => {
  const { SportName, SportImage } = req.body;

  if (!SportName || !SportImage) {
    return res.status(400).json({ message: "SportName and SportImage are required" });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO Sport (SportName, SportImage) VALUES (?, ?)",
      [SportName, SportImage]
    );

    return res.status(201).json({
      message: "Sport added successfully",
      idSport: result.insertId,
      SportName,
      SportImage,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server cannot add sport" });
  }
});

// --------------------
// PUT update sport by ID
// Body can include SportName and/or SportImage
// --------------------
app.put("/updateSport/:idSport", async (req, res) => {
  const { idSport } = req.params;
  const { SportName, SportImage } = req.body;

  if (!SportName && !SportImage) {
    return res.status(400).json({ message: "Provide SportName or SportImage to update" });
  }

  try {
    // Build dynamic update
    const fields = [];
    const values = [];

    if (SportName) {
      fields.push("SportName = ?");
      values.push(SportName);
    }
    if (SportImage) {
      fields.push("SportImage = ?");
      values.push(SportImage);
    }

    values.push(idSport);

    const [result] = await pool.execute(
      `UPDATE Sport SET ${fields.join(", ")} WHERE idSport = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Sport not found" });
    }

    return res.json({ message: "Sport updated successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server cannot update sport" });
  }
});

// --------------------
// DELETE sport by ID
// --------------------
app.delete("/deleteSport/:idSport", async (req, res) => {
  const { idSport } = req.params;

  try {
    const [result] = await pool.execute(
      "DELETE FROM Sport WHERE idSport = ?",
      [idSport]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Sport not found" });
    }

    return res.json({ message: "Sport deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server cannot delete sport" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at ${PORT}`);
});
