import dotenv from "dotenv";

dotenv.config();

// The tests must behave the same on every machine, so fix these here.
// "false" (not delete): later dotenv loads never overwrite a value that is already set.
process.env.REQUIRE_EMAIL_VERIFICATION = "true";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-only-secret";
process.env.RESEND_API_KEY = process.env.RESEND_API_KEY || "re_test_placeholder";
process.env.EMAIL_FROM = process.env.EMAIL_FROM || "Huddle <onboarding@resend.dev>";