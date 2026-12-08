import { Component, Directive, ElementRef, inject, Input, OnDestroy } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap/modal';

/**
 * A minimal directive making an element act as a drag handle for another element.
 * Dragging is done by applying a CSS `translate` to the target element,
 * which is kept inside the viewport.
 */
@Directive({
	selector: '[ngbdDragHandle]',
	host: {
		style: 'cursor: move; touch-action: none; user-select: none',
		'(pointerdown)': 'onPointerDown($event)',
		'(window:resize)': 'move()',
	},
})
export class NgbdDragHandle implements OnDestroy {
	private readonly handle = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
	private x = 0;
	private y = 0;
	private stopDragging: () => void = () => {};

	/**
	 * The element that will be moved when dragging the handle
	 */
	@Input('ngbdDragHandle') target: HTMLElement | undefined;

	onPointerDown(event: PointerEvent) {
		// ignore clicks on interactive elements inside the handle, like the close button
		if (!this.target || event.button !== 0 || (event.target as HTMLElement).closest('button')) {
			return;
		}

		const startX = event.clientX - this.x;
		const startY = event.clientY - this.y;

		const onMove = (e: PointerEvent) => this.move(e.clientX - startX, e.clientY - startY);

		this.stopDragging();
		this.stopDragging = () => {
			this.handle.removeEventListener('pointermove', onMove);
			this.handle.removeEventListener('pointerup', this.stopDragging);
			this.handle.removeEventListener('pointercancel', this.stopDragging);
			this.stopDragging = () => {};
		};

		// pointer capture keeps events coming to the handle even when the pointer leaves it
		this.handle.setPointerCapture(event.pointerId);
		this.handle.addEventListener('pointermove', onMove);
		this.handle.addEventListener('pointerup', this.stopDragging);
		this.handle.addEventListener('pointercancel', this.stopDragging);
	}

	/**
	 * Moves the target to the given translation, keeping it inside the viewport.
	 * Without arguments it only re-applies the current translation (ex. after a window resize).
	 */
	move(x = this.x, y = this.y) {
		const target = this.target;
		if (!target) {
			return;
		}

		// the target's position without the current translation
		const rect = target.getBoundingClientRect();
		const left = rect.left - this.x;
		const top = rect.top - this.y;
		const { clientWidth, clientHeight } = document.documentElement;

		// if the target is bigger than the viewport, its top-left corner wins
		const minX = -left;
		const minY = -top;
		const maxX = Math.max(minX, clientWidth - left - rect.width);
		const maxY = Math.max(minY, clientHeight - top - rect.height);

		this.x = Math.min(Math.max(x, minX), maxX);
		this.y = Math.min(Math.max(y, minY), maxY);
		target.style.translate = `${this.x}px ${this.y}px`;
	}

	ngOnDestroy() {
		this.stopDragging();
	}
}

@Component({
	selector: 'ngbd-modal-draggable-content',
	imports: [NgbdDragHandle],
	template: `
		<div class="modal-header" [ngbdDragHandle]="dialog">
			<h4 class="modal-title">Drag me by the header</h4>
			<button type="button" class="btn-close" aria-label="Close" (click)="activeModal.dismiss('Cross click')"></button>
		</div>
		<div class="modal-body">
			<p>Hello, {{ name }}!</p>
		</div>
		<div class="modal-footer">
			<button type="button" class="btn btn-outline-secondary" (click)="activeModal.close('Close click')">Close</button>
		</div>
	`,
})
export class NgbdModalDraggableContent {
	readonly activeModal = inject(NgbActiveModal);

	@Input() name: string;
	@Input() dialog: HTMLElement | undefined;
}

@Component({
	selector: 'ngbd-modal-draggable',
	templateUrl: './modal-draggable.html',
})
export class NgbdModalDraggable {
	private readonly modalService = inject(NgbModal);

	open() {
		const modalRef = this.modalService.open(NgbdModalDraggableContent);
		modalRef.componentInstance.name = 'World';
		modalRef.componentInstance.dialog = modalRef.modalDialogElement;
	}
}
