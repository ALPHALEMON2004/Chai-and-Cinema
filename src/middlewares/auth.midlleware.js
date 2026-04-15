import jwt from "jsonwebtoken"
import {pool} from "../../index.mjs"
import ApiError from "../common/ApiError.js"

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "")

    if (!token) {
      throw ApiError.unauthorized( "Unauthorized request")
    }

    const secret = process.env.ACCESS_TOKEN_SECRET_KEY || "dev-secret-key"
    const decoded = jwt.verify(token, secret)

    const result = await pool.query(
      "SELECT id, name, email FROM users WHERE id = $1",
      [decoded.id]
    )

    if (result.rowCount === 0) {
      throw ApiError.unauthorized("Invalid token")
    }

    req.user = result.rows[0]
    next()

  } catch (error) {
    throw ApiError.unauthorized();
  }
}

export default verifyToken;