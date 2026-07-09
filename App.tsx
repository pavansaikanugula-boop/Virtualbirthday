import { useState } from 'react';
import Landing from './pages/Landing';
import Celebration from './pages/Celebration';

export interface UserData {
  name: string;
  dob: string;
}

export default function App() {
  const [user, setUser] = useState<UserData | null>(null);

  return user ? (
    <Celebration name={user.name} dob={user.dob} onReset={() => setUser(null)} />
  ) : (
    <Landing onSubmit={setUser} />
  );
}
