Feature: API Testing with Rest Assured Style
  
  Background:
    Given I set base URL to "https://api.example.com"

  Scenario: GET request with header validation
    When I set header "Accept" to "application/json"
    And I send "GET" request to "/users"
    Then response status code should be 200
    And response content type should be "application/json"
    And response body path "users[0].name" should be "John Doe"

  Scenario: POST request with body
    When I set header "Content-Type" to "application/json"
    And I send "POST" request to "/users" with body:
      """
      {
        "name": "John Doe",
        "email": "john@example.com",
        "age": 30
      }
      """
    Then response status code should be 201
    And response header "Location" should be present
