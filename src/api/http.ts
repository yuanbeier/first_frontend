import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      (error.response?.data as { message?: string } | undefined)?.message ??
      '请求失败，请稍后重试'
    return Promise.reject(new Error(message))
  },
)

export default http
