import Joi from "joi";
import BaseDto from "../../common/dto/base.dto.js";

class RegisterDto extends BaseDto{
 static schema= Joi.object({
    name: Joi.string().min(2).required(),
    email: Joi.string().email().required(),
    password: Joi.string().message("Password must be at least 6 characters long").min(6).required()
 });
}
export default RegisterDto;