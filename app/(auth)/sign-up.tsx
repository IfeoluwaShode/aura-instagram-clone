import { Redirect } from "expo-router";

/** Google SSO on the login screen handles both login and sign-up. */
export default function Signup() {
  return <Redirect href="/(auth)/login" />;
}
