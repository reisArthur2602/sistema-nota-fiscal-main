import { listUsers } from '../actions';
import { TeamTable } from './team-table';

export const TeamContent = async () => {
    const users = await listUsers();
    return <TeamTable users={users} />;
};
