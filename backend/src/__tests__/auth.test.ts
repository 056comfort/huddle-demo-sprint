import prisma from "../config/prisma";
import request from "supertest";
import app from "../app";
import { sendEmail } from "../services/emailService";

// Never send a real email from a test.
jest.mock("../services/emailService", () => ({
  __esModule: true,
  sendEmail: jest.fn().mockResolvedValue(undefined),
}));

const testEmail = `jest-${Date.now()}@example.com`;
const testPassword = "TestPassword123!";
const testName = "Jest Test User";

describe("Authentication API", () => {
  let token: string;

  it("should register a new user and ask them to verify their email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: testName, email: testEmail, password: testPassword });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe(
      "Registration successful. Please check your email to verify your account."
    );
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("should reject duplicate registration", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: testName, email: testEmail, password: testPassword });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      message: "An account with this email already exists",
    });
  });

  it("should block login until the email is verified", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: testEmail, password: testPassword });

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      message: "Please verify your email before logging in",
    });
  });

  it("should reject an invalid login", async () => {
    await prisma.user.update({
      where: { email: testEmail },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpires: null,
      },
    });

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: testEmail, password: "WrongPassword123!" });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Invalid email or password",
    });
  });

  it("should successfully login after verification", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: testEmail, password: testPassword });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Login successful");
    expect(response.body).toHaveProperty("token");
    expect(response.body.user).toHaveProperty("id");
    expect(response.body.user.name).toBe(testName);
    expect(response.body.user.email).toBe(testEmail);

    token = response.body.token;
  });

  it("should return the authenticated user", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toHaveProperty("id");
    expect(response.body.user.name).toBe(testName);
    expect(response.body.user.email).toBe(testEmail);
  });
});

afterAll(async () => {
  // Remove the user this test created, then disconnect.
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.$disconnect();
});