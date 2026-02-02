#!/bin/bash

# Installs WordPress coding standards and testing library
# Usage: bash bin/install-wp-tests.sh <db_name> <db_user> <db_pass> [db_host] [wp_version]

if [ $# -lt 3 ]; then
	echo "Usage: $0 <db_name> <db_user> <db_pass> [db_host] [wp_version]"
	exit 1
fi

DB_NAME=$1
DB_USER=$2
DB_PASS=$3
DB_HOST=${4-localhost}
WP_VERSION=${5-latest}

set -ex

# Create database
mysqladmin create $DB_NAME --user="$DB_USER" --password="$DB_PASS" --host="$DB_HOST" 2>/dev/null || true

# Download WordPress test library
WP_TESTS_DIR=${WP_TESTS_DIR-/tmp/wordpress-tests-lib}
WP_CORE_DIR=${WP_CORE_DIR-/tmp/wordpress}

mkdir -p $WP_TESTS_DIR
mkdir -p $WP_CORE_DIR

if [ ! -f $WP_TESTS_DIR/wp-tests-config.php ]; then
	wget -q -O $WP_TESTS_DIR/wp-tests-config-sample.php http://develop.svn.wordpress.org/branches/$WP_VERSION/wp-tests-config-sample.php

	sed $WP_TESTS_DIR/wp-tests-config-sample.php \
		-e "s:dirname( __FILE__ ) . '/src/':$WP_CORE_DIR/:g" \
		-e "s/youremptytestdbnamehere/$DB_NAME/g" \
		-e "s/yourusernamehere/$DB_USER/g" \
		-e "s/yourpasswordhere/$DB_PASS/g" \
		-e "s|localhost|$DB_HOST|g" \
		> $WP_TESTS_DIR/wp-tests-config.php
fi

if [ ! -d $WP_CORE_DIR/wp-includes ]; then
	wget -q -O /tmp/wordpress.tar.gz https://wordpress.org/wordpress-$WP_VERSION.tar.gz
	tar --strip-components=1 -zxmf /tmp/wordpress.tar.gz -C $WP_CORE_DIR
	rm /tmp/wordpress.tar.gz
fi

if [ ! -d $WP_CORE_DIR/wp-content/plugins/custom-categories-list ]; then
	ln -s "$(pwd)" $WP_CORE_DIR/wp-content/plugins/custom-categories-list
fi

echo "WordPress tests installed in $WP_TESTS_DIR"
echo "WordPress core installed in $WP_CORE_DIR"
echo ""
echo "To run tests:"
echo "  export WP_TESTS_DIR=$WP_TESTS_DIR"
echo "  phpunit"
