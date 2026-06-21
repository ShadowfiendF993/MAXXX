import { mockUsers } from './mockUsers.js';

export async function fetchUsers() {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users');
    if (!response.ok) throw new Error('API не доступен');
    const data = await response.json();
    return data.map((user, index) => ({
      ...user,
      name: mockUsers[index % mockUsers.length].name,
      username: mockUsers[index % mockUsers.length].username,
      email: mockUsers[index % mockUsers.length].email,
      address: { city: mockUsers[index % mockUsers.length].address.city }
    }));
  } catch (error) {
    console.warn('Внешний API недоступен, используем локальные данные');
    return mockUsers;
  }
}