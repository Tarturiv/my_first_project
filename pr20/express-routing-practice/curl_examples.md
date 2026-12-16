# БАЗОВЫЕ МАРШРУТЫ

# Главная страница
curl http://localhost:3000/

# Статус сервера
curl http://localhost:3000/api/status

# Health check
curl http://localhost:3000/health

# ПОЛЬЗОВАТЕЛИ

# Получить всех пользователей
curl http://localhost:3000/api/users

# Фильтр по роли
curl "http://localhost:3000/api/users?role=admin"

# Поиск по имени
curl "http://localhost:3000/api/users?search=Иван"

# Комбинированный фильтр
curl "http://localhost:3000/api/users?role=user&search=Мария"

# Получить пользователя по ID
curl http://localhost:3000/api/users/1

# Неверный ID (400)
curl http://localhost:3000/api/users/abc

# Несуществующий пользователь (404)
curl http://localhost:3000/api/users/999

# Создать пользователя
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Алексей Смирнов","email":"alex@example.com","role":"user"}'

# Создать без обязательных полей (400)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Без Email"}'

# Создать с дублирующимся email (409)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Дубль","email":"ivan@example.com"}'

# Обновить пользователя
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Иван Обновлённый","role":"admin"}'

# Удалить пользователя
curl -X DELETE http://localhost:3000/api/users/3

# ТОВАРЫ

# Получить все товары
curl http://localhost:3000/api/products

# Фильтр по категории
curl "http://localhost:3000/api/products?category=electronics"

# Фильтр по наличию
curl "http://localhost:3000/api/products?inStock=true"

# Фильтр по цене
curl "http://localhost:3000/api/products?minPrice=1000&maxPrice=40000"

# Комбинированный фильтр
curl "http://localhost:3000/api/products?category=electronics&inStock=true&maxPrice=35000"

# Получить товар по ID
curl http://localhost:3000/api/products/1

# Создать товар
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Планшет","price":25000,"category":"electronics","inStock":true}'

# Создать без обязательных полей (400)
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Без цены"}'

# ОБРАБОТКА ОШИБОК

# Несуществующий маршрут (404)
curl http://localhost:3000/api/unknown