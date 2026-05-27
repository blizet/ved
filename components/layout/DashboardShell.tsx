import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { WsProvider } from "../providers/WsProvider";

type Props = {
  children: React.ReactNode;
  topTitle?: string;
  showBack?: boolean;
};

export function DashboardShell({
  children,
  topTitle,
  showBack = true,
}: Props) {
  return (
    <WsProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar title={topTitle} showBack={showBack} />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </WsProvider>
  );
}
