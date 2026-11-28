import { SignJWT, jwtVerify } from "jose";

const getSecretKey = () => new TextEncoder().encode(process.env.JWT_SECRET);

export function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || "1d")
    .sign(getSecretKey());
};

export async function verifyJwtToken(token) {
  const { payload } = await jwtVerify(token, getSecretKey());
  return payload;
};
