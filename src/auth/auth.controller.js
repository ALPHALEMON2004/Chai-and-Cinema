// import * as authService from './auth.service.js';
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../../index.mjs";
import ApiError from "../common/ApiError.js";
import ApiResponse from "../common/ApiRespornse.js";

// const register =async(req,res)=>{
//     const user=await authService.register(req.body);
//     res.status(201).json(user);
// }




const handelRegister=async(req,res)=>{

 try{

    const {name,email,password}=req.body;

    // console.log(name,email,password);
    const existing = await pool.query("select * from users where email=$1",[email]);
    
    //If row count is greater than 0 then user exists
    if(existing.rowCount>0){
        throw ApiError.conflict("user exists");
    }
   
    //hash the password before storing it in the database
     const Password_hashed=await bcrypt.hash(password,10);
   
     const result=await pool.query("insert into users(name,email,password_hash) values($1,$2,$3) returning id,name,email",[name,email,Password_hashed]);


    return ApiResponse.created(res,"user created successfully",result.rows[0]);

}catch(err){
    console.log(err);
    if(err instanceof ApiError){
        throw err;
    }
    throw ApiError.internalServerError(err.message || "something went wrong");
}

}


const handelLogin=async(req,res)=>{ 
    try{
        const {email,password}=req.body;

        const result=await pool.query("select * from users where email=$1",[email]);
         

        //if result is zero then user does not exist
        if(result.rowCount===0){
            throw ApiError.notFound("user not found");
        }
        //other wise we got him 
        const user=result.rows[0];

        //compare the password with the hashed password in the database
        const Matched_RuSure = await bcrypt.compare(password,user.password_hash);
        if(!Matched_RuSure){
            throw ApiError.unauthorized("invalid credentials");
        }


        const secret = process.env.ACCESS_TOKEN_SECRET_KEY || "dev-secret-key";
        const Token_Access = jwt.sign({ id: user.id, email: user.email }, secret, { expiresIn: "2h" });

        return ApiResponse.ok(res,"login successful",{name:user.name,email:user.email,accessToken:Token_Access});
   

    } catch(err){
        console.log(err);
        if(err instanceof ApiError){
            throw err;
        }
        throw ApiError.internalServerError(err.message || "something went wrong");
    }
}

export { handelRegister,handelLogin };