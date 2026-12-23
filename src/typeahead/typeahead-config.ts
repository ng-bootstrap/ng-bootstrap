import { Service } from '@angular/core';
import { PlacementArray } from '@ng-bootstrap/ng-bootstrap/utils';
import { Options } from '@popperjs/core';

/**
 * A configuration service for the [`NgbTypeahead`](#/components/typeahead/api#NgbTypeahead) component.
 *
 * You can inject this service, typically in your root component, and customize the values of its properties in
 * order to provide default values for all the typeaheads used in the application.
 */
@Service()
export class NgbTypeaheadConfig {
	container;
	editable = true;
	focusFirst = true;
	/** Accessible name for the list of suggestions. */
	popupAriaLabel = 'Suggestions';
	selectOnExact = false;
	showHint = false;
	placement: PlacementArray = ['bottom-start', 'bottom-end', 'top-start', 'top-end'];
	popperOptions = (options: Partial<Options>) => options;
}
