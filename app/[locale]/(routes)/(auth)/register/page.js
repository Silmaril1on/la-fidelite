import { createAuthMetadata } from "../metadata";
import RegisterForm from "./RegisterForm";

export function generateMetadata() {
  return createAuthMetadata("register");
}

export default function RegisterPage() {
  return <RegisterForm />;
}
