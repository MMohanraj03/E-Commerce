import axios from 'axios';
export default axios.create({baseURL:(import.meta.env.VITE_API_URL||'')+'/api',withCredentials:true,headers:{'X-Requested-With':'XMLHttpRequest'}});
export const inr=p=>'₹'+(p/100).toLocaleString('en-IN');
