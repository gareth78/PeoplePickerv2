import SampleClient from "./SampleClient";

export const metadata = {
  title: "Sample Data | People Picker",
};

export default function SamplePage() {
  const task = process.env.TASK ?? "Build People Picker MVP based on Okta directory integration";
  return <SampleClient task={task} />;
}
