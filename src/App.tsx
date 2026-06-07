import { ShellProvider } from './shell/ShellProvider';
import AppFrame from './shell/layout/AppFrame';

function App() {
  return (
    <ShellProvider>
      <AppFrame />
    </ShellProvider>
  );
}

export default App;
