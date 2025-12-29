export interface User {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
    role: "admin" | "user" | "guest";
    tags: string[];
    createdAt: string;
}

export interface Post {
    id: string;
    title: string;
    content: string;
    authorId: number;
}
