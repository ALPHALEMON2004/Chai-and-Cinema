
const validate = (Dtoclass)=>{
    return (req,res,next)=>{
     const {errors,value}= Dtoclass.validate(req.body);
     if(errors.length){
        return res.status(400).json({errors: errors.map((err)=>err.message)});
     }
     req.body = value;
     next();

    }
}

export default validate;