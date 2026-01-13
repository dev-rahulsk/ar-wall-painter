import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://10.27.142.9:8000',
  timeout: 30000,
});
