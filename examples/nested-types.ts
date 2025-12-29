import { Address, UserStatus } from "./models/common";

export interface Company {
    name: string;
    address: Address;
}

export interface UserProfile {
    id: number;
    username: string;
    status: UserStatus;
    company: Company;
    friends: {
        id: number;
        name: string;
    }[];
}
