Feature: Database Operations with Oracle

  Background:
    Given I connect to the Oracle database

  Scenario: Query user data
    When I execute query "SELECT * FROM users WHERE age > :age"
    Then query should return 2 rows
    And query result should contain:
      | id | name      | email             | age |
      | 1  | John Doe  | john@example.com  | 30  |
      | 2  | Jane Doe  | jane@example.com  | 28  |

  Scenario: Execute stored procedure
    When I execute stored procedure "CREATE_USER" with parameters:
      | name     | email            | age |
      | Bob Smith| bob@example.com  | 25  |
    And I execute query "SELECT * FROM users WHERE email = 'bob@example.com'"
    Then query should return 1 rows
    And query result should contain:
      | name      | email           | age |
      | Bob Smith | bob@example.com | 25  |
