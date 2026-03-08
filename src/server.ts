import express from 'express';
import dotenv from 'dotenv';
import router from './routes/identifyRoute';

dotenv.config();

const app = express();

app.use(express.json());

app.get('/',(_req,res) => {
    res.send("Identity Reconciliation API Running");
});

app.use("/",router);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at ${PORT}`)
});