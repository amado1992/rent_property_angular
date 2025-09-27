import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, exhaustMap, map, tap} from 'rxjs/operators';
import {NgxSpinnerService} from 'ngx-spinner';
import {of} from 'rxjs';

import * as remissionsActions from './remissions.actions';
import {RemissionService} from '../services/remission.service';
import * as generalActions from '../../common/redux/general.actions';

@Injectable()
export class RemissionsEffects {

    constructor(private _actions$: Actions,
                private _remissionService: RemissionService,
                private _spinner: NgxSpinnerService) {
    }

    filterAllRemissions$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.filterAllRemissions),
            exhaustMap(action => {
                return this._remissionService.filterAll(action.filter).pipe(
                    map(data => {
                        return remissionsActions.filterAllRemissionsComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    addProductsOfList$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.addProductsOfList),
            map(action => {
                const data = action.params;
                return remissionsActions.addProductsOfListComplete({data});
            })
        )
    );

    addNewRemission$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.addNewRemission),
            // tap((action) => this.spinner.show()),
            exhaustMap(action => {
                return this._remissionService.add(action.params).pipe(
                    map(data => {
                        // this.spinner.hide();
                        return remissionsActions.addNewRemissionComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    saveRemission$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.saveRemission),
            map(action => {
                const data = action.params;
                return remissionsActions.saveRemissionComplete({data});
            })
        )
    );

    updateRemission$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.updateRemission),
            exhaustMap(action => {
                return this._remissionService.update(action.params).pipe(
                    map(data => {
                        return remissionsActions.updateRemissionComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    destroyRemission$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.destroyRemission),
            exhaustMap(action => {
                return this._remissionService.destroy(action.params).pipe(
                    map(data => {
                        return remissionsActions.destroyRemissionComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );

    getRemissionFile$ = createEffect(() =>
        this._actions$.pipe(
            ofType(remissionsActions.getRemissionFile),
            exhaustMap(action => {
                return this._remissionService.getFile(action.params).pipe(
                    map(data => {
                        return remissionsActions.getRemissionFileComplete({data});
                    }),
                    catchError(error => of(generalActions.finish_state({error})))
                );
            })
        )
    );
}
