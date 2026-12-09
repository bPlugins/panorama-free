import { MediaUpload } from '@wordpress/block-editor';
import { Button, PanelRow, Placeholder } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { useState } from 'react';


export const MediaPlaceholder = props => {
	const { className = '', onChange, icon = 'format-image', type = 'image', typeName = '', placeholder = __('Paste or type a image URL', 'panorama') } = props;

	const [mediaSource, setMediaSource] = useState();

	return <Placeholder className={`bPlMediaPlaceholder ${className}`} label={sprintf(/* translators: %s: media type name, e.g. image. */ __('Upload %s', 'panorama'), typeName || type)}
		instructions={sprintf(/* translators: %1$s: media type name, e.g. image. */ __('Upload a %1$s or paste/write %1$s url to get started.', 'panorama'), typeName || type)}
		icon={icon}>
			<MediaUpload
				allowedTypes={[type]}
				onSelect={({ id, url, alt, title }) => onChange({ id, url, alt, title })}
				render={({ open }) => <Button isPrimary onClick={open}> {__('Upload', 'panorama')} </Button>}
			/>

		<PanelRow className='bPlUrlInput'>
			<h3> {__('Or', 'panorama')} </h3>
			<input
				type='url'
				aria-label={__('URL', 'panorama')}
				placeholder={placeholder}
				onChange={src => setMediaSource(src.target.value)}
				value={mediaSource}
			/>
			<Button label={__('Apply', 'panorama')} type='submit' onClick={e => {
				e.preventDefault();
				onChange({ id: null, url: mediaSource, alt: '', title: '' });
				setMediaSource('');
			}} >{__('Apply', 'panorama')}</Button>
		</PanelRow>
	</Placeholder>
}