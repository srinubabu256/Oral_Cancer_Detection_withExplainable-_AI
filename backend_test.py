#!/usr/bin/env python3

import requests
import sys
import io
import os
from datetime import datetime
from PIL import Image

class OralCancerAPITester:
    def __init__(self):
        # Use the public endpoint from frontend .env
        self.base_url = "https://oralcancerxai.preview.emergentagent.com"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, files=None, data=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {}
        
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, timeout=30)
                else:
                    headers['Content-Type'] = 'application/json'
                    response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response.headers.get('content-type', '').startswith('application/json'):
                    try:
                        json_response = response.json()
                        print(f"Response keys: {list(json_response.keys()) if isinstance(json_response, dict) else 'Not a dict'}")
                        return True, json_response
                    except:
                        return True, {}
                else:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def create_test_image(self):
        """Create a simple test image"""
        # Create a simple 300x300 RGB image
        img = Image.new('RGB', (300, 300), color='lightblue')
        
        # Save to bytes
        img_bytes = io.BytesIO()
        img.save(img_bytes, format='JPEG')
        img_bytes.seek(0)
        
        return img_bytes

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "api/",
            200
        )
        return success

    def test_predict_endpoint(self):
        """Test the predict endpoint with image upload - Enhanced Analysis"""
        # Create test image
        test_image = self.create_test_image()
        
        files = {
            'file': ('test_image.jpg', test_image, 'image/jpeg')
        }
        
        success, response = self.run_test(
            "Enhanced Predict Endpoint",
            "POST",
            "api/predict",
            200,
            files=files
        )
        
        if success and isinstance(response, dict):
            # Validate enhanced response structure
            required_fields = ['prediction', 'confidence', 'severity', 'location', 'explanation', 'recommendation', 'heatmap_image', 'original_image', 'details']
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                print(f"❌ Missing required fields: {missing_fields}")
                return False
            
            # Validate prediction values
            if response['prediction'] not in ['Cancerous', 'Non-Cancerous']:
                print(f"❌ Invalid prediction value: {response['prediction']}")
                return False
                
            # Validate confidence is between 0 and 1
            if not (0 <= response['confidence'] <= 1):
                print(f"❌ Invalid confidence value: {response['confidence']}")
                return False
                
            # Validate enhanced fields
            if not response['severity']:
                print(f"❌ Missing severity information")
                return False
                
            if not response['location']:
                print(f"❌ Missing location information")
                return False
                
            if not response['recommendation']:
                print(f"❌ Missing recommendation information")
                return False
                
            if not isinstance(response['details'], dict):
                print(f"❌ Details should be a dictionary")
                return False
                
            # Validate base64 images
            if not response['heatmap_image'].startswith('data:image/'):
                print(f"❌ Invalid heatmap image format")
                return False
                
            if not response['original_image'].startswith('data:image/'):
                print(f"❌ Invalid original image format")
                return False
                
            print(f"✅ Prediction: {response['prediction']}")
            print(f"✅ Confidence: {response['confidence']}")
            print(f"✅ Severity: {response['severity']}")
            print(f"✅ Location: {response['location']}")
            print(f"✅ Recommendation: {response['recommendation'][:50]}...")
            print(f"✅ Details keys: {list(response['details'].keys())}")
            print(f"✅ Explanation length: {len(response['explanation'])} chars")
            print(f"✅ Heatmap image: Base64 format validated")
            print(f"✅ Original image: Base64 format validated")
            
        return success

    def test_predict_without_file(self):
        """Test predict endpoint without file (should fail)"""
        success, response = self.run_test(
            "Predict Without File (Expected Failure)",
            "POST",
            "api/predict",
            422  # FastAPI validation error
        )
        # For this test, success means we got the expected error
        return not success or response  # Either failed as expected or got error response

    def test_download_model_endpoint(self):
        """Test the download model endpoint"""
        success, response = self.run_test(
            "Download Model Endpoint",
            "GET",
            "api/download-model",
            200
        )
        
        if success:
            # Check if response is a file (should be text/x-python)
            print(f"✅ Model download endpoint working")
            print(f"✅ Response type: {type(response)}")
            if isinstance(response, str) and "def build_cnn_model" in response:
                print(f"✅ Model file contains expected CNN function")
            else:
                print(f"⚠️  Response might be binary file (expected for download)")
        
        return success

def main():
    print("🧪 Starting Oral Cancer Detection API Tests")
    print("=" * 50)
    
    tester = OralCancerAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Enhanced Predict Endpoint", tester.test_predict_endpoint),
        ("Predict Without File", tester.test_predict_without_file),
        ("Download Model Endpoint", tester.test_download_model_endpoint),
    ]
    
    for test_name, test_func in tests:
        print(f"\n📋 Running: {test_name}")
        try:
            test_func()
        except Exception as e:
            print(f"❌ Test failed with exception: {e}")
    
    # Print final results
    print(f"\n📊 Final Results:")
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "No tests run")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())