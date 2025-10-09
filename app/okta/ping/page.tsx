import OktaPingClient from "./PingClient";

export const metadata = {
  title: "Okta Ping | People Picker",
};

export default function OktaPingPage() {
  const task = process.env.TASK ?? "Build People Picker MVP based on Okta directory integration";
  return <OktaPingClient task={task} />;
}
