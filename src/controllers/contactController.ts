import {Request,Response} from 'express';
import { identifyContact } from '../services/contactService';

export const identify = async (req:Request, res:Response)=> {
    const {email,phoneNumber } = req.body as {email? : string; phoneNumber?: string};

    if(!email && !phoneNumber){
        res.status(400).json({error: "At least one of email or phoneNumber is required"});
        return;
    }

    try{
        const result = await identifyContact({email,phoneNumber});
        res.status(200).json(result);
    }catch(err){
        console.error(err);
        res.status(500).json({error: "Internal server error."});
        return;
    }
};