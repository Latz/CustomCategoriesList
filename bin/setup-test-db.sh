#!/bin/bash

# Custom Categories List - Test Database Setup
# Initializes WordPress test database schema

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Configuration
WP_TESTS_DIR="${WP_TESTS_DIR:-/tmp/wordpress-tests-lib}"
DB_NAME="wordpress_test"
DB_USER="root"
DB_PASSWORD="root"
DB_HOST="localhost"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}WordPress Test Database Setup${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check if WordPress test library exists
if [ ! -d "$WP_TESTS_DIR" ]; then
  echo -e "${RED}✗ WordPress test library not found at: $WP_TESTS_DIR${NC}"
  echo ""
  echo "To install first, run:"
  echo "  bash bin/install-wp-tests.sh $DB_NAME $DB_USER $DB_PASSWORD $DB_HOST latest"
  echo ""
  exit 1
fi

echo -e "${GREEN}✓ WordPress test library found${NC}"
echo "  Location: $WP_TESTS_DIR"
echo ""

# Check if test config exists
if [ ! -f "$WP_TESTS_DIR/wp-tests-config.php" ]; then
  echo -e "${RED}✗ wp-tests-config.php not found${NC}"
  echo ""
  echo "Creating config file..."
  cat > "$WP_TESTS_DIR/wp-tests-config.php" << EOF
<?php
// ** MySQL settings ** //
define( 'DB_NAME', '$DB_NAME' );
define( 'DB_USER', '$DB_USER' );
define( 'DB_PASSWORD', '$DB_PASSWORD' );
define( 'DB_HOST', '$DB_HOST' );
define( 'DB_CHARSET', 'utf8' );
define( 'DB_COLLATE', '' );

\$table_prefix = 'wptests_';

define( 'WP_TESTS_DOMAIN', 'example.org' );
define( 'WP_TESTS_EMAIL', 'admin@example.org' );
define( 'WP_TESTS_TITLE', 'Test Blog' );

define( 'WP_PHP_BINARY', 'php' );
define( 'ABSPATH', '/tmp/wordpress/' );

require_once ABSPATH . 'wp-settings.php';
EOF
  echo -e "${GREEN}✓ Config file created${NC}"
fi

echo ""
echo -e "${BLUE}Initializing database schema...${NC}"
echo ""

# Create the database
echo -e "${YELLOW}1. Creating test database...${NC}"
mariadb -u "$DB_USER" -p"$DB_PASSWORD" -h "$DB_HOST" -e "CREATE DATABASE IF NOT EXISTS $DB_NAME;" 2>/dev/null && \
echo -e "${GREEN}   ✓ Database created${NC}" || \
echo -e "${YELLOW}   ⚠ Database already exists (or permission issue)${NC}"

echo ""
echo -e "${YELLOW}2. Installing WordPress test schema...${NC}"

# Run WordPress test bootstrap to initialize database
php -r "
error_reporting( 0 );
define( 'WP_TESTS_CONFIG_FILE_PATH', '$WP_TESTS_DIR/wp-tests-config.php' );
define( 'ABSPATH', '/tmp/wordpress/' );

// Load WordPress test functions
require_once '$WP_TESTS_DIR/includes/functions.php';

// Load test bootstrap - this creates all tables
require_once '$WP_TESTS_DIR/bootstrap.php';

// Verify tables were created
global \$wpdb;
\$tables = \$wpdb->get_results( 'SHOW TABLES;' );

if ( ! empty( \$tables ) ) {
  echo \"✓ Tables created successfully\n\";
  echo 'Found ' . count( \$tables ) . ' tables' . PHP_EOL;
} else {
  echo \"✗ No tables found\n\";
  exit( 1 );
}
" 2>&1 | grep -E "✓|✗|Found|WordPress|Error"

TEST_RESULT=${PIPESTATUS[0]}

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

if [ $TEST_RESULT -eq 0 ]; then
  echo -e "${GREEN}✓ Test database setup complete!${NC}"
  echo ""
  echo "You can now run the PHP tests:"
  echo "  bash bin/run-tests.sh"
  echo ""
else
  echo -e "${YELLOW}⚠ Database setup may have encountered issues${NC}"
  echo ""
  echo "Try these steps:"
  echo "  1. Check MariaDB is running: mariadb -u $DB_USER -p$DB_PASSWORD -h $DB_HOST -e 'SELECT 1;'"
  echo "  2. Check database exists: mariadb -u $DB_USER -p$DB_PASSWORD -h $DB_HOST -e 'SHOW DATABASES;'"
  echo "  3. Check config file: $WP_TESTS_DIR/wp-tests-config.php"
  echo ""
fi

echo ""
exit $TEST_RESULT
