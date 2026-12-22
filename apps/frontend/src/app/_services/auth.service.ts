import { Injectable } from "@angular/core";
import { LoggedUser } from "../_typings/auth/auth.typings";
import { TypeUtil } from "../util/type.util";
import { LocalStorageService } from "../local-storage.service";
import { HttpClient } from "@angular/common/http";
import { inject } from "@angular/core";

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private loggedUser: LoggedUser | null = null;

    private readonly localStorageService = inject(LocalStorageService);
    private readonly httpClient = inject(HttpClient);

    constructor() {
        this.observeLoggedUser();
    }

    private observeLoggedUser(): void {
        const loggedUserFromLS = this.localStorageService.getItem('userStringified');
        if (loggedUserFromLS) {
            const parsedLoggedUserFromLS = JSON.parse(loggedUserFromLS);
            if (TypeUtil.isLoggedUser(parsedLoggedUserFromLS)) {
                this.loggedUser = JSON.parse(loggedUserFromLS);
                return;
            }
        }
        this.httpClient.get<LoggedUser>('/api/auth/logged-user').subscribe({
            next: (loggedUser) => {
                this.loggedUser = loggedUser;
            },
            error: (error) => {
                console.error(error);
            },
        });
    }

    getLoggedUser(): LoggedUser | null {
        return this.loggedUser;
    }

    getLoggedUserProperty<T extends keyof LoggedUser>(property: T): LoggedUser[T] | undefined {
        return this.loggedUser?.[property];
    }
}
