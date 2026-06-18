import { createAuthMetadata } from "../metadata";
import LoginForm from "./LoginForm";

export function generateMetadata() {
  return createAuthMetadata("login");
}

export default function LoginPage() {
  return <LoginForm />;
}
