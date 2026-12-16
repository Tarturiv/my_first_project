$base = "http://localhost:3000"

function Show-Result($title, $method, $url, $body = $null) {
    Write-Host "$title" -ForegroundColor Yellow
    Write-Host "$method $url" -ForegroundColor Gray
    try {
        $params = @{
            Uri         = $url
            Method      = $method
            ErrorAction = 'Stop'
        }
        if ($body) {
            $params.Body        = $body
            $params.ContentType = 'application/json; charset=utf-8'
        }
        $resp = Invoke-WebRequest @params
        $code = $resp.StatusCode
        $text = $resp.Content
    } catch {
        $resp = $_.Exception.Response
        if ($resp) {
            $code = [int]$resp.StatusCode
            $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
            $text = $reader.ReadToEnd()
        } else {
            $code = "ERR"
            $text = $_.Exception.Message
        }
    }
    $color = if ($code -ge 200 -and $code -lt 300) { "Green" }
             elseif ($code -ge 400 -and $code -lt 500) { "Yellow" }
             else { "Red" }
    Write-Host "HTTP $code" -ForegroundColor $color
    Write-Host $text
}

# Базовые GET 
Show-Result "1. Главная страница" "GET" "$base/"
Show-Result "2. Health check" "GET" "$base/health"
Show-Result "3. Статус" "GET" "$base/api/status"

# Пользователи: GET 
Show-Result "4. Все пользователи" "GET" "$base/api/users"
Show-Result "5. Фильтр role=admin" "GET" "$base/api/users?role=admin"
Show-Result "6. Поиск search=Мария" "GET" "$base/api/users?search=Мария"
Show-Result "7. Пользователь по ID=1" "GET" "$base/api/users/1"

# Пользователи: ошибки 
Show-Result "8. Неверный ID (ожидается 400)" "GET" "$base/api/users/abc"
Show-Result "9. Несуществующий ID (ожидается 404)" "GET" "$base/api/users/999"

# Пользователи: POST 
Show-Result "10. Создать пользователя (ожидается 201)" "POST" "$base/api/users" `
    '{"name":"Алексей Смирнов","email":"alex@example.com","role":"user"}'

Show-Result "11. Дубликат email (ожидается 409)" "POST" "$base/api/users" `
    '{"name":"Дубль","email":"ivan@example.com"}'

Show-Result "12. Без обязательных полей (ожидается 400)" "POST" "$base/api/users" `
    '{"name":"Без Email"}'

# Пользователи: PUT 
Show-Result "13. Обновить пользователя ID=1 (ожидается 200)" "PUT" "$base/api/users/1" `
    '{"name":"Иван Обновленный","role":"admin"}'

# Пользователи: DELETE 
Show-Result "14. Удалить пользователя ID=3 (ожидается 200)" "DELETE" "$base/api/users/3"

# Товары 
Show-Result "15. Все товары" "GET" "$base/api/products"
Show-Result "16. Фильтр category=electronics" "GET" "$base/api/products?category=electronics"
Show-Result "17. Фильтр inStock=true" "GET" "$base/api/products?inStock=true"
Show-Result "18. Фильтр по цене 1000..40000" "GET" "$base/api/products?minPrice=1000&maxPrice=40000"
Show-Result "19. Товар по ID=1" "GET" "$base/api/products/1"
Show-Result "20. Создать товар (ожидается 201)" "POST" "$base/api/products" `
    '{"name":"Планшет","price":25000,"category":"electronics","inStock":true}'

# 404 
Show-Result "21. Неизвестный маршрут (ожидается 404)" "GET" "$base/api/unknown"

Write-Host "Проверка завершена." -ForegroundColor Green