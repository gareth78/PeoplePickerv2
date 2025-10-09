import HealthClient from "./HealthClient";

export const metadata = {
  title: "Health | People Picker",
};

export default function HealthPage() {
  const task = process.env.TASK ?? "Build People Picker MVP based on Okta directory integration";
  const buildInfo = {
    node: process.version,
    env: process.env.NODE_ENV,
  };

  return <HealthClient task={task} buildInfo={buildInfo} />;
}
