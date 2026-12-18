<?php
/**
 * Plugin Name: CEG – safari booking box on the safari page only
 * Description: ceg-booking-extras.php prints its "CEG booking v2" block (the Udawalawe safari
 *              booking box) on every product page. On all other tours it hid the date and guest
 *              fields, so they could not be booked. This removes that block from every product
 *              page except the Udawalawe safari (product 6066). Delete this file to undo.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'template_redirect', function () {
	if ( ! function_exists( 'is_product' ) || ! is_product() ) {
		return;
	}
	if ( 6066 === (int) get_queried_object_id() ) {
		return; // Udawalawe safari: keep the safari booking box.
	}
	ob_start( function ( $html ) {
		$start = '<!-- CEG booking v2 START -->';
		$end   = '<!-- CEG booking v2 END -->';
		$a     = strpos( $html, $start );
		$b     = ( false === $a ) ? false : strpos( $html, $end, $a );
		if ( false === $a || false === $b ) {
			return $html;
		}
		return substr( $html, 0, $a ) . substr( $html, $b + strlen( $end ) );
	} );
} );
