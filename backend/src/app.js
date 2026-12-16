const express=require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const app=express();

app.use(cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
/**
 * routes accuired
 */

const authRouter=require('./routes/auth.routes');
const accountRouter=require('./routes/account.routes')
const transactionRouter=require('./routes/transaction.routes')

/**
 * routes used
 */
app.get('/',(req,res)=>{
    res.send("system is up and running")
})
app.use('/api/auth',authRouter)
app.use('/api/account',accountRouter)
app.use('/api/transaction',transactionRouter)

module.exports=app;
