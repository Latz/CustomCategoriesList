#!/bin/bash

# Custom Categories List - PHP Test Runner
# Runs PHPUnit tests for the plugin

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default values
WP_TESTS_DIR="${WP_TESTS_DIR:-/tmp/wordpress-tests-lib}"
VERBOSE=0
COVERAGE=0
TEST_SUITE="CodeValidationTest"
ADDITIONAL_TESTS="SettingsTest"

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --verbose|-v)
      VERBOSE=1
      shift
      ;;
    --coverage|-c)
      COVERAGE=1
      shift
      ;;
    --integration)
      TEST_SUITE="RenderTest"
      shift
      ;;
    --help|-h)
      echo "Usage: $0 [OPTIONS]"
      echo ""
      echo "Test Suites:"
      echo "  Default (CodeValidationTest):  20 tests, no database required ✓"
      echo "  --integration (RenderTest):    30 integration tests, requires WordPress setup"
      echo ""
      echo "Options:"
      echo "  -v, --verbose    Show verbose output"
      echo "  -c, --coverage   Generate coverage report"
      echo "  -h, --help       Show this help message"
      echo ""
      echo "Environment variables:"
      echo "  WP_TESTS_DIR     Path to WordPress test library (default: /tmp/wordpress-tests-lib)"
      echo ""
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}Custom Categories List - PHP Test Runner${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if WordPress test library exists
if [ ! -d "$WP_TESTS_DIR" ]; then
  echo -e "${YELLOW}⚠️  WordPress test library not found at: $WP_TESTS_DIR${NC}"
  echo ""
  echo "To install, run:"
  echo "  bash bin/install-wp-tests.sh wordpress_test root root localhost latest"
  echo ""
  exit 1
fi

echo -e "${GREEN}✓ WordPress test library found${NC}"
echo "  Location: $WP_TESTS_DIR"
echo ""
echo -e "${YELLOW}Running ${TEST_SUITE} test suite${NC}"
echo ""

# Build phpunit command
PHPUNIT_CMD="phpunit --bootstrap php-tests/bootstrap.php php-tests/${TEST_SUITE}.php"
if [ ! -z "$ADDITIONAL_TESTS" ]; then
  for test_file in $ADDITIONAL_TESTS; do
    PHPUNIT_CMD="$PHPUNIT_CMD php-tests/${test_file}.php"
  done
fi

# Add verbose flag if requested
if [ $VERBOSE -eq 1 ]; then
  echo -e "${YELLOW}Running tests in verbose mode...${NC}"
  echo ""
  PHPUNIT_CMD="$PHPUNIT_CMD --verbose"
fi

# Add coverage report if requested
if [ $COVERAGE -eq 1 ]; then
  echo -e "${YELLOW}Generating coverage report...${NC}"
  echo ""
  PHPUNIT_CMD="$PHPUNIT_CMD --coverage-html coverage/php/"
fi

# Run tests
echo -e "${BLUE}Running tests...${NC}"
echo ""

export WP_TESTS_DIR="$WP_TESTS_DIR"
eval "$PHPUNIT_CMD"

TEST_EXIT_CODE=$?

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

if [ $TEST_EXIT_CODE -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
else
  echo -e "${YELLOW}⚠️  Some tests failed (exit code: $TEST_EXIT_CODE)${NC}"
fi

# Show coverage report location if generated
if [ $COVERAGE -eq 1 ]; then
  echo ""
  echo "📊 Coverage report generated:"
  echo "  coverage/php/index.html"
fi

echo ""
exit $TEST_EXIT_CODE
