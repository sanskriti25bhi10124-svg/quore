import Join from "./pages/Join";
import Ticket from "./pages/Ticket";
import Staff from "./pages/Staff";
import Display from "./pages/Display";

export default function App() {
  const [, page, id] = window.location.pathname.split("/");
  if (page === "ticket") return <Ticket token={id} />;
  if (page === "staff") return <Staff />;
  if (page === "display") return <Display />;
  return <Join />;
}
