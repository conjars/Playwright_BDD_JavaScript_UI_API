Feature: Excel Import Export Functionality
  As a user
  I want to export data to Excel, modify it, and import it back
  So that I can bulk edit data efficiently

  Scenario: Export data to Excel, modify it, and verify after import
    Given I am on the data management page
    When I click on "Export to Excel" button
    Then the Excel file should be downloaded
    When I modify the data in the Excel file
      | Sheet    | Row | Column    | NewValue     |
      | Users    | 2   | firstName | John Updated |
      | Products | 1   | price     | 29.99        |
    And I import the modified Excel file
    Then the UI should reflect the updated values
    And the data should be consistent across all sheets

  Scenario: Import Excel with different column names and verify self-healing
    Given I have an Excel file with modified column names
      | Original   | Modified     |
      | firstName  | First Name   |
      | lastName   | Last Name    |
      | email      | Email Address|
    When I import the Excel file with modified headers
    Then the system should automatically map the columns
    And the data should be imported correctly
    And I should see the mapping report
