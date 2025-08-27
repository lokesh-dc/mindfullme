import requests
import sys
import json
from datetime import datetime, date

class MentalHealthAPITester:
    def __init__(self, base_url="https://wellness-buddy-27.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_journal_id = None
        self.created_mood_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2, default=str)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error Response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error Text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_create_journal_entry(self):
        """Test creating a journal entry"""
        journal_data = {
            "title": "Test Journal Entry",
            "content": "This is a test journal entry for API testing.",
            "mood_score": 7,
            "mood_emoji": "🙂"
        }
        success, response = self.run_test("Create Journal Entry", "POST", "journal", 200, journal_data)
        if success and 'id' in response:
            self.created_journal_id = response['id']
            print(f"   Created journal ID: {self.created_journal_id}")
        return success

    def test_get_all_journal_entries(self):
        """Test getting all journal entries"""
        return self.run_test("Get All Journal Entries", "GET", "journal", 200)

    def test_get_specific_journal_entry(self):
        """Test getting a specific journal entry"""
        if not self.created_journal_id:
            print("❌ Skipped - No journal ID available")
            return False
        return self.run_test("Get Specific Journal Entry", "GET", f"journal/{self.created_journal_id}", 200)

    def test_update_journal_entry(self):
        """Test updating a journal entry"""
        if not self.created_journal_id:
            print("❌ Skipped - No journal ID available")
            return False
        
        update_data = {
            "title": "Updated Test Journal Entry",
            "content": "This journal entry has been updated via API testing.",
            "mood_score": 8,
            "mood_emoji": "😄"
        }
        return self.run_test("Update Journal Entry", "PUT", f"journal/{self.created_journal_id}", 200, update_data)

    def test_create_mood_entry(self):
        """Test creating a mood entry"""
        mood_data = {
            "mood_score": 6,
            "mood_emoji": "😐",
            "notes": "Feeling okay today, just testing the API."
        }
        success, response = self.run_test("Create Mood Entry", "POST", "mood", 200, mood_data)
        if success and 'id' in response:
            self.created_mood_id = response['id']
            print(f"   Created mood ID: {self.created_mood_id}")
        return success

    def test_get_all_mood_entries(self):
        """Test getting all mood entries"""
        return self.run_test("Get All Mood Entries", "GET", "mood", 200)

    def test_get_today_mood(self):
        """Test getting today's mood entry"""
        return self.run_test("Get Today's Mood", "GET", "mood/today", 200)

    def test_delete_journal_entry(self):
        """Test deleting a journal entry"""
        if not self.created_journal_id:
            print("❌ Skipped - No journal ID available")
            return False
        return self.run_test("Delete Journal Entry", "DELETE", f"journal/{self.created_journal_id}", 200)

    def test_invalid_journal_entry(self):
        """Test getting non-existent journal entry"""
        return self.run_test("Get Invalid Journal Entry", "GET", "journal/invalid-id", 404)

    def test_invalid_journal_update(self):
        """Test updating non-existent journal entry"""
        update_data = {
            "title": "Invalid Update",
            "content": "This should fail."
        }
        return self.run_test("Update Invalid Journal Entry", "PUT", "journal/invalid-id", 404, update_data)

    def test_invalid_journal_delete(self):
        """Test deleting non-existent journal entry"""
        return self.run_test("Delete Invalid Journal Entry", "DELETE", "journal/invalid-id", 404)

    def test_empty_journal_creation(self):
        """Test creating journal entry with missing fields"""
        empty_data = {}
        return self.run_test("Create Empty Journal Entry", "POST", "journal", 422, empty_data)

    def test_empty_mood_creation(self):
        """Test creating mood entry with missing fields"""
        empty_data = {}
        return self.run_test("Create Empty Mood Entry", "POST", "mood", 422, empty_data)

def main():
    print("🧠 Mental Health Companion API Testing")
    print("=" * 50)
    
    tester = MentalHealthAPITester()
    
    # Test sequence
    test_functions = [
        tester.test_health_check,
        tester.test_root_endpoint,
        tester.test_create_journal_entry,
        tester.test_get_all_journal_entries,
        tester.test_get_specific_journal_entry,
        tester.test_update_journal_entry,
        tester.test_create_mood_entry,
        tester.test_get_all_mood_entries,
        tester.test_get_today_mood,
        tester.test_delete_journal_entry,
        tester.test_invalid_journal_entry,
        tester.test_invalid_journal_update,
        tester.test_invalid_journal_delete,
        tester.test_empty_journal_creation,
        tester.test_empty_mood_creation,
    ]
    
    # Run all tests
    for test_func in test_functions:
        try:
            test_func()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())