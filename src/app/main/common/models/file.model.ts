export class FileModel {
    id: number;
    name: string;
    url: string;
    url_complete: string;
    mime_type: string;
    folder_name: string;
    post_image: boolean;
    
    constructor() {
        this.id = 0;
    }
}
