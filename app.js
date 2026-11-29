const express = require("express");
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
const pool = require("./db")

// Корневой маршрут
app.get("/", (req, res) => {
    res.send("Express работает!");
});

app.get("/api/info", (req, res) => {
    res.json({
        application: "Web Technologies",
        technology: "Node.js + Express",
        database: "PostgreSQL"
    });
});

app.post("/api/test", (req, res) => {
    res.json({
        message: "Данные получены",
        data: req.body
    });
});

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW() AS current_time");
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка подключения к базе данных" });
    }
});

app.get("/api/flights", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT "nomer_reisa", "gorod_vilet", "gorod_prilet", "vremya_vileta", "cena", "mesta", "dostupno", "CreatedAt", "Description", "BaggageWeight"
            FROM "Flights"
            ORDER BY "nomer_reisa"
        `);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка получения рейсов" });
    }
});

app.get("/api/flights/search", async (req, res) => {
    try {
        const city = req.query.name || ""; // в URL пишем ?name=Минск
        const result = await pool.query(`
            SELECT * FROM "Flights"
            WHERE "gorod_vilet" ILIKE $1 OR "gorod_prilet" ILIKE $1
            ORDER BY "nomer_reisa"
        `, [`%${city}%`]);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка поиска" });
    }
});

app.get("/api/flights/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const result = await pool.query(`
            SELECT "nomer_reisa", "gorod_vilet", "gorod_prilet", "vremya_vileta", "cena", "mesta", "dostupno", "CreatedAt", "Description", "BaggageWeight"
            FROM "Flights"
            WHERE "nomer_reisa" = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Рейс не найден" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка получения рейса" });
    }
});


app.post("/api/flights", async (req, res) => {
    try {
        const { gorod_vilet, gorod_prilet, vremya_vileta, cena, mesta, dostupno, description, baggageWeight } = req.body;

        // Валидация
        if (!gorod_vilet || !gorod_prilet || cena === undefined) {
            return res.status(400).json({ error: "Некорректные данные рейса" });
        }

        const result = await pool.query(`
            INSERT INTO "Flights" ("gorod_vilet", "gorod_prilet", "vremya_vileta", "cena", "mesta", "dostupno", "CreatedAt", "Description", "BaggageWeight")
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `, [gorod_vilet, gorod_prilet, vremya_vileta, cena, mesta, dostupno, new Date().toISOString(), description, baggageWeight]);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка создания рейса" });
    }
});

app.put("/api/flights/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { gorod_vilet, gorod_prilet, vremya_vileta, cena, mesta, dostupno, description, baggageWeight } = req.body;

        const result = await pool.query(`
            UPDATE "Flights"
            SET "gorod_vilet" = $1, "gorod_prilet" = $2, "vremya_vileta" = $3, "cena" = $4, "mesta" = $5, "dostupno" = $6, "Description" = $7, "BaggageWeight" = $8
            WHERE "nomer_reisa" = $9
            RETURNING *
        `, [gorod_vilet, gorod_prilet, vremya_vileta, cena, mesta, dostupno, description, baggageWeight, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Рейс не найден" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка изменения рейса" });
    }
});

app.delete("/api/flights/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const result = await pool.query(`
            DELETE FROM "Flights" WHERE "nomer_reisa" = $1 RETURNING *
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Рейс не найден" });
        }
        res.json({ message: "Рейс удалён", product: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка удаления рейса" });
    }
});

app.use((req, res) => {
    res.status(404).json({ error: "Маршрут не найден" });
});

app.listen(port, "0.0.0.0", () => {
    console.log(`Server started on port ${port}`);
});