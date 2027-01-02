/**
 * "Try our demo" rows next to the image / video upload fields (panorama settings, WooCommerce
 * product settings and Elementor). "Use demo" asks the server for the demo as a Media Library
 * attachment and puts it in the field next to the row.
 */
( function () {
	'use strict';

	var data = window.bppivDemo;
	if ( ! data ) {
		return;
	}

	var request = function ( type ) {
		var body = new window.FormData();
		body.append( 'action', data.action );
		body.append( 'nonce', data.nonce );
		body.append( 'type', type );

		return window.fetch( data.ajaxUrl, { method: 'POST', credentials: 'same-origin', body: body } )
			.then( function ( response ) {
				return response.json();
			} )
			.then( function ( json ) {
				if ( ! json || ! json.success ) {
					throw new Error( json && json.data && json.data.message ? json.data.message : data.i18n.failed );
				}
				return json.data;
			} );
	};

	// Panorama / product settings: fill the upload field the row sits in.
	var fillField = function ( strip, media ) {
		var field = strip.closest( '.csf-field' );
		if ( ! field ) {
			return;
		}

		// "media" fields have .csf--url; "upload" fields have a plain text input.
		var url = field.querySelector( '.csf--url' ) || field.querySelector( '.csf--wrap input[type="text"]' );
		if ( ! url ) {
			return;
		}

		var set = function ( selector, value ) {
			var input = field.querySelector( selector );
			if ( input ) {
				input.value = value;
			}
		};

		// Same values the media picker of the field sets (see the Codestar media field).
		set( '.csf--id', media.id );
		set( '.csf--width', media.width );
		set( '.csf--height', media.height );
		set( '.csf--alt', media.alt );
		set( '.csf--title', media.title );
		set( '.csf--description', media.description );
		set( '.csf--thumbnail', media.thumbnail );

		var preview = field.querySelector( '.csf--preview' );
		var src = field.querySelector( '.csf--src' );
		if ( preview && src ) {
			src.setAttribute( 'src', media.thumbnail );
			preview.classList.remove( 'hidden' );
		}
		var remove = field.querySelector( '.csf--remove' );
		if ( remove ) {
			remove.classList.remove( 'hidden' );
		}

		url.value = media.url;
		// The live preview and the field dependencies listen to this.
		if ( window.jQuery ) {
			window.jQuery( url ).trigger( 'change' );
		} else {
			url.dispatchEvent( new window.Event( 'change', { bubbles: true } ) );
		}
	};

	// Elementor: set the widget's media control.
	var fillElementor = function ( strip, media ) {
		var control = strip.getAttribute( 'data-control' );
		var elementor = window.elementor;
		if ( ! control || ! elementor || ! window.$e ) {
			return;
		}

		var view = elementor.getPanelView && elementor.getPanelView().getCurrentPageView && elementor.getPanelView().getCurrentPageView();
		var edited = view && view.getOption && view.getOption( 'editedElementView' );
		var container = edited && edited.getContainer && edited.getContainer();
		if ( ! container ) {
			return;
		}

		var settings = {};
		settings[ control + '_source' ] = 'library';
		settings[ control ] = { url: media.url, id: media.id, size: '', alt: media.alt, source: 'library' };
		window.$e.run( 'document/elements/settings', { container: container, settings: settings, options: { external: true } } );
	};

	document.addEventListener( 'click', function ( event ) {
		var button = event.target.closest( '.bppiv-demo__use' );
		if ( ! button ) {
			return;
		}

		event.preventDefault();

		var strip = button.closest( '.bppiv-demo' );
		var error = strip.querySelector( '.bppiv-demo__error' );
		var label = button.textContent;

		if ( button.getAttribute( 'aria-busy' ) ) {
			return;
		}
		button.setAttribute( 'aria-busy', 'true' );
		button.textContent = data.i18n.working;
		error.hidden = true;

		request( strip.getAttribute( 'data-type' ) )
			.then( function ( media ) {
				if ( strip.hasAttribute( 'data-control' ) ) {
					fillElementor( strip, media );
				} else {
					fillField( strip, media );
				}
			} )
			.catch( function ( problem ) {
				error.textContent = problem && problem.message ? problem.message : data.i18n.failed;
				error.hidden = false;
			} )
			.then( function () {
				button.removeAttribute( 'aria-busy' );
				button.textContent = label;
			} );
	} );
}() );
