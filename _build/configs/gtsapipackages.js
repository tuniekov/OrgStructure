// Документы сотрудника ведёт отдел кадров
const DOC_G = 'Administrator,hr,Отдел кадров'
// Структура и карточки сотрудников (ИНН, СНИЛС, адрес, телефон, дата рождения) — только кадры.
// Раньше read был открыт любому залогиненному: страница 679 закрыта, а API — нет.
const HR_G = 'Administrator,hr,Отдел кадров'
// Отсутствия (в т.ч. больничные) — кадры и начцеха
const ABS_G = 'Administrator,hr,Отдел кадров,ceh_boss'
// Кнопка «В командировку» над таблицей сотрудников: отметить людей → одна форма.
// Права ещё раз проверяет OrgStructure::sendTrip (gtsAPI группы «пакет/метод» не проверяет)
const SEND_TRIP = {
    action:'orgstructure/send_trip',
    head:true,
    label:'В командировку',
    icon:'pi pi-send',
    groups:ABS_G,
    modal_form:{
        title:'Командировка отмеченным',
        fields:{
            filial_id:{ label:'В филиал', type:'autocomplete', table:'osFilial' },
            date_from:{ label:'С', type:'date' },
            date_to:{ label:'По', type:'date' },
            comment:{ label:'Примечание', type:'textarea' },
        },
        buttons:{ submit:{ label:'Отправить', icon:'pi pi-send' } }
    }
}
// СИЗ выдают те же, кто выдавал через подотчёт, плюс кадры
const PPE_G = 'Administrator,hr,Отдел кадров,ceh_boss,Снабжение'

export default {
    orgstructure:{
        name:'orgstructure', //имя пакета MODX
        gtsAPITables:{
            osTree:{
                table:'osTree', //Название таблицы
                //class:'osTree', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:30, // при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 3, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:HR_G, //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                gtsAPIUniTreeClass:{ // Определения связанных таблиц. Нужны для синхронизации названий записей с таблицей UniTree.
                    osOrg: {
                        title_field: 'name', // поле названия в связанной таблице.
                        svg: //svg картинка таблицы в дереве
                        `
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                            <path d="M12 7v14"></path>
                            <path d="M8 3h8"></path>
                        </svg>
                        `
                    },
                    osFilial: {
                        title_field: 'name',
                        svg:`
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                            <polyline points="9 22 9 12 15 12 15 22"></polyline>
                            <rect x="10" y="14" width="4" height="2"></rect>
                        </svg>
                        `
                    },
                    osDepartment: {
                        title_field: 'name',
                        svg:`
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M2 9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z"></path>
                            <path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"></path>
                            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="12" y1="12" x2="12" y2="12.01"></line>
                            <line x1="8" y1="12" x2="8" y2="12.01"></line>
                            <line x1="16" y1="12" x2="16" y2="12.01"></line>
                        </svg>
                        `
                    },
                    osEmployee: {
                        title_field: 'name',
                        svg:`
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                            <line x1="8" y1="16" x2="16" y2="16"></line>
                        </svg>
                        `
                    },
                },
                properties: { // свойства таблицы
                    actions:{ // Действия определенные для таблицы. Для дерева это действия в раскрывающемся списке дерева.
                        create:{ //создать
                            tables:{ // определяет кнопку создать для разных таблиц gtsAPI
                                osOrg:{ // Для таблицы с именем table="osOrg"
                                    groups:'Administrator', //Группа пользователей которым разрешено создавать организации
                                    label:'Создать организацию',
                                    parent_classes:['root'], //'root' можно создавать в корне дерева
                                    cls: 'p-button-rounded p-button-info',
                                    form:'UniTree', // пока нужно. Предустановленая форма для создания узла дерева.
                                    add_fields: { //добавочные поля в форму
                                        active: {
                                            label: 'Включено',
                                            type: 'boolean',
                                            default: 1,
                                        },
                                    }
                                },
                                osFilial:{
                                    groups:'Administrator',
                                    label:'Создать филиал',
                                    parent_classes:['osOrg'],
                                    cls: 'p-button-rounded p-button-info',
                                    form:'UniTree',
                                    add_fields: {
                                        active: {
                                            label: 'Включено',
                                            type: 'boolean',
                                            default: 1,
                                        },
                                    }
                                },
                                osDepartment:{
                                    groups:'Administrator,hr,Отдел кадров',
                                    label:'Создать отдел',
                                    parent_classes:['osFilial', 'osDepartment'],
                                    cls: 'p-button-rounded p-button-info',
                                    form:'UniTree',
                                    add_fields: {
                                        active: {
                                            label: 'Включено',
                                            type: 'boolean',
                                            default: 1,
                                        },
                                    }
                                },
                                osEmployee:{
                                    groups:'Administrator,hr,Отдел кадров',
                                    label:'Создать сотрудника',
                                    parent_classes:['osFilial', 'osDepartment'],
                                    cls: 'p-button-rounded p-button-info',
                                    form:'UniTree',
                                    title_label: 'Имя пользователя',
                                    add_fields: {
                                        active: {
                                            label: 'Включено',
                                            type: 'boolean',
                                            default: 1,
                                        },
                                        post_id: {
                                            label: 'Должность',
                                            type: 'autocomplete',
                                            table: 'osPost',
                                        },
                                    }
                                },
                            }
                        },
                        update:{ // обновить узел (нужно для drag-and-drop — меняет parent_id, menuindex, parents_ids)
                            groups:'Administrator,hr,Отдел кадров'
                        },
                        delete:{ // удалить узел дерева
                            groups:'Administrator' // разрешено только администраторам.
                        },
                    },
                    nodeclick:{ //Действия при клике на узел дерева
                        classes:{ // Определяет действие при клике для разных классов узла
                            osOrg:{ //Для класс osOrg в панели связанной с деревом показывает табы
                                label: 'Организация', //подпись панели
                                tabs:{ //конфигурация табов
                                    main:{ //таб
                                        type:'form', //В табе форма редактирования
                                        title:'Основное', // подпись таба
                                        table:'osOrg', //Таблица gtsAPI с редактируемыми записями
                                    },
                                    employees:{
                                        type:'table', //В табе отображается таблица
                                        title:'Сотрудники', // подпись таба
                                        table:'osEmployeeChild', //Таблица gtsAPI с редактируемыми записями
                                        where:{ //Фильтр записей в таблице
                                            parents_ids: 'tree_id' //parents_ids: особое условие, что отбираются записи дочерние id заданному в parents_ids
                                            //'tree_id' подставляется id записе в дереве (В таблице osTree).
                                            //'current_id' id в связанной таблице. То есть это target_id из таблицы дерева
                                        }
                                    },
                                    // справочник ролей отделов (osRole): завести роль, потом поставить её отделу во вкладке «Роли»
                                    roles:{
                                        type:'table',
                                        title:'Роли отделов',
                                        table:'osRole',
                                    }
                                }
                            },
                            osFilial:{
                                label: 'Филиал',
                                tabs:{
                                    main:{
                                        type:'form',
                                        title:'Основное',
                                        table:'osFilial',
                                    },
                                    employees:{
                                        type:'table',
                                        title:'Сотрудники',
                                        table:'osEmployeeChild',
                                        where:{
                                            parents_ids: 'tree_id'
                                        }
                                    }
                                }
                            },
                            osDepartment:{
                                label: 'Отдел',
                                tabs:{
                                    main:{
                                        type:'form',
                                        title:'Основное',
                                        table:'osDepartment',
                                    },
                                    employees:{
                                        type:'table',
                                        title:'Сотрудники',
                                        table:'osEmployeeChild',
                                        where:{
                                            parents_ids: 'tree_id'
                                        }
                                    },
                                    access:{
                                        type:'table',
                                        title:'Права доступа',
                                        table:'osAccess',
                                        where:{
                                            tree_id: 'tree_id'
                                        }
                                    },
                                    // роли отдела (osRole): по ним компоненты выбирают людей, напр. «ИТР»
                                    roles:{
                                        type:'table',
                                        title:'Роли',
                                        table:'osDepartmentRole',
                                        where:{
                                            department_id: 'current_id'
                                        }
                                    }
                                }
                            },
                            osEmployee:{
                                label: 'Сотрудник',
                                tabs:{
                                    main:{
                                        type:'form',
                                        title:'Основное',
                                        table:'osEmployee',
                                    },
                                    // Раздел со своими вкладками: у документов разный набор
                                    // полей, но общая таблица osEmployeeDoc
                                    docs:{
                                        type:'tabs',
                                        title:'Документы',
                                        tabs:{
                                            contract:{
                                                title:'Договор',
                                                table:'osEmpDocContract',
                                                where:{ employee_id:'current_id' },
                                            },
                                            agreements:{
                                                title:'Доп. соглашения',
                                                table:'osEmpDocAgreement',
                                                where:{ employee_id:'current_id' },
                                            },
                                            qualification:{
                                                title:'Квалификация',
                                                table:'osEmpDocQual',
                                                where:{ employee_id:'current_id' },
                                            },
                                        },
                                    },
                                    // База инструмента и СИЗ одна (компонент PVPodotchet),
                                    // но выданное смотрят раздельно: спецодежда со сроками
                                    // носки нужна кадрам, инструмент — цеху
                                    tmc:{
                                        type:'tabs',
                                        title:'Инструменты и СИЗ',
                                        tabs:{
                                            tools:{
                                                title:'Инструменты',
                                                table:'PVPdEmployeeTools',
                                                where:{ employee_id:'current_id' },
                                            },
                                            // 06.10.2026: простая табличка вместо поштучного
                                            // учёта PVPdEmployeePpe
                                            ppe:{
                                                title:'СИЗ',
                                                table:'osEmpPpe',
                                                where:{ employee_id:'current_id' },
                                            },
                                            // Выдано ему, но «1» ещё нет: пока это не его
                                            // остаток, в вкладках выше этой вещи не будет
                                            wait:{
                                                title:'Ждут подтверждения',
                                                table:'PVPdEmpWait',
                                                where:{ to_employee_id:'current_id' },
                                            },
                                            // Что получал, что сдавал — нужно при увольнении
                                            history:{
                                                title:'История',
                                                table:'PVPdEmpHistory',
                                                where:{ employee_id:'current_id' },
                                            },
                                        },
                                    },
                                    // Отпуск / больничный / отгул / прогул — Люся v2 не ставит человека в эти даты
                                    absences:{
                                        type:'table',
                                        title:'Отсутствия и командировки',
                                        table:'osAbsence',
                                        where:{ employee_id:'current_id' },
                                    },
                                }
                            },
                        }
                    },
                    useUniTree : true, //Включаем когда есть таблица - дерево и есть связанные таблицы. Если только таблица дерево, то выключаем
                    extendedModResource : false, //Включаем, если таблица дерево наследует modResource или связано с modResource
                    rootIds: 0, //С какого узла показывать дерево. Показываются дочерние только (Наверное, потом проверить).
                    idField:'id',
                    parentIdField: 'parent_id',
                    parents_idsField: 'parents_ids',
                    menuindexField: 'menuindex',
                    classField: 'class',
                    isLeaf:{ //Условие какие узлы дерева не имеют дочерних элементов.
                        class:'osEmployee'
                    },
                    nodeSort:{ //Порядок детей внутри узла
                        foldersFirst: true, //Папки (организации/филиалы/отделы) выше листьев (сотрудников)
                        default: ['menuindex','id'], //Разделы — в ручном порядке (drag-and-drop пишет menuindex)
                        classes:{ //Порядок для узлов конкретного класса. Префикс '-' — по убыванию
                            osEmployee: ['title'], //Сотрудники — по алфавиту внутри своего раздела
                        }
                    }
                },
                "fields": {
                    "id": {
                        "type": "view",
                        "class": "osTree"
                    },
                    "parent_id": {
                        "type": "hidden",
                        "class": "osTree"
                    },
                    "parents_ids": {
                        "type": "hidden",
                        "class": "osTree"
                    },
                    "title": {
                        "type": "text",
                        "class": "osTree",
                        "label": "\u0417\u0430\u0433\u043e\u043b\u043e\u0432\u043e\u043a"
                    },
                    "class": {
                        "type": "hidden",
                        "class": "osTree"
                    },
                    "target_id": {
                        "type": "hidden",
                        "class": "osTree"
                    },
                    "menuindex": {
                        "type": "hidden",
                        "class": "osTree"
                    }
                }
            },
            osOrg:{
                table:'osOrg', //Название таблицы
                //class:'osOrg', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'os_org_id', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:3, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:'', // названия нужны в автокомплитах других компонентов (Squd) //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$name}', // шаблон записей для автокомплект
                        where:{
                            "name:LIKE":"%query%", // Условие поиска в поле
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                    actions:{ // Действия определенные для таблицы. read, create, update, delete стандартные
                        read:{ groups:HR_G },
                        update:{
                            groups:'Administrator' //Можно определить группы пользователей которые могут изменять запись
                        }
                    },
                    fields:{ // поля таблицы
                        id:{ //имя поля
                            type:'view', //тип поля
                        },
                        name:{ //имя поля
                            label:'Имя', //подпись поля
                            type:'text', //тип поля
                        },
                        active:{
                            label:'Включено',
                            type:'boolean',
                        },
                    }
                }
            },
            osFilial:{
                table:'osFilial', //Название таблицы
                //class:'osFilial', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'os_filial_id', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:5, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:'', // названия нужны в автокомплитах других компонентов (Squd) //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$name}', // шаблон записей для автокомплект
                        where:{
                            "name:LIKE":"%query%", // Условие поиска в поле
                        },
                        "default_row": {
                            "default": 1
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                    actions:{
                        read:{ groups:HR_G },
                        update:{
                            groups:'Administrator'
                        }
                    },
                    fields:{
                        id:{
                            type:'view',
                        },
                        name:{
                            label:'Имя',
                            type:'text',
                        },
                        default:{
                            label:'По умолчанию',
                            type:'boolean',
                        },
                        active:{
                            label:'Включено',
                            type:'boolean',
                        },
                        trip_access:{
                            label:'Командированным — права на все наряды и склады филиала',
                            type:'boolean',
                        },
                    }
                }
            },
            osDepartment:{
                table:'osDepartment', //Название таблицы
                //class:'osDepartment', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'os_department_id', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:5, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:'', // названия нужны в автокомплитах других компонентов (Squd) //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$name}', // шаблон записей для автокомплект
                        where:{
                            "name:LIKE":"%query%", // Условие поиска в поле
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                    actions:{
                        read:{ groups:HR_G },
                        update:{
                            groups:'Administrator,hr,Отдел кадров'
                        }
                    },
                    fields:{
                        id:{
                            type:'view',
                        },
                        name:{
                            label:'Название отдела',
                            type:'text',
                        },
                        active:{
                            label:'Включено',
                            type:'boolean',
                        },
                        sync_to_zeh:{
                            label:'Синхронизировать в Цех',
                            type:'boolean',
                        },
                    }
                }
            },
            // Справочник ролей отделов. Роли заводят пакеты, которым они нужны (gtsCraft — «ИТР», код itr)
            osRole:{
                table:'osRole',
                autocomplete_field:'role_id',
                version:2,
                type: 1,
                authenticated:true,
                groups:'',
                permitions:'',
                active:true,
                properties: {
                    autocomplete:{
                        tpl:'{$name}',
                        where:{ "name:LIKE":"%query%", "active":1 },
                        limit:0,
                    },
                    actions:{
                        read:{ groups:HR_G },
                        create:{ groups:HR_G },
                        update:{ groups:HR_G },
                        delete:{ groups:'Administrator' }
                    },
                    fields:{
                        id:{ type:'view' },
                        name:{ label:'Роль', type:'text' },
                        code:{ label:'Код (для компонентов)', type:'text' },
                        active:{ label:'Включено', type:'boolean' },
                    }
                }
            },
            // Роли отдела — вкладка «Роли» отдела в «Структуре организации»
            osDepartmentRole:{
                table:'osDepartmentRole',
                version:1,
                type: 1,
                authenticated:true,
                groups:'',
                permitions:'',
                active:true,
                properties: {
                    actions:{
                        read:{ groups:HR_G },
                        create:{ groups:'Administrator,hr,Отдел кадров' },
                        update:{ groups:'Administrator,hr,Отдел кадров' },
                        delete:{ groups:'Administrator,hr,Отдел кадров' }
                    },
                    fields:{
                        id:{ type:'view' },
                        department_id:{ label:'Отдел', type:'autocomplete', table:'osDepartment', readonly:1 },
                        role_id:{ label:'Роль', type:'autocomplete', table:'osRole' },
                    }
                }
            },
            osPost:{
                table:'osPost', //Название таблицы
                //class:'osPost', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'os_post_id', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:3, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:'', // названия нужны в автокомплитах других компонентов (Squd) //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$name}', // шаблон записей для автокомплект
                        where:{
                            "name:LIKE":"%query%", // Условие поиска в поле
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                    actions:{
                        read:{ groups:HR_G },
                        create:{
                            groups:'Administrator,hr,Отдел кадров'
                        },
                        update:{
                            groups:'Administrator,hr,Отдел кадров'
                        },
                        delete:{
                            groups:'Administrator'
                        }
                    },
                    fields:{
                        id:{
                            type:'view',
                        },
                        name:{
                            label:'Название должности',
                            type:'text',
                        },
                    }
                }
            },
            osEmployee:{
                table:'osEmployee', //Название таблицы
                //class:'osEmployee', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'os_employee_id', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:13, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:'', //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    limit:30,
                    // Карточка сотрудника по мокапу отдела кадров: две колонки и блоки.
                    // Раньше поля шли одной колонкой, а справа оставалось пустое поле экрана.
                    form:{
                        block_cols:2,
                        // Карточка длиннее экрана: тянуться вниз за «Сохранить» неудобно
                        autosave:true,
                        blocks:{
                            main:{
                                label:'Личные данные',
                                fields:'id,name,post_id,user_id,birth_date,sex,inn,snils,photo',
                            },
                            work:{
                                label:'Работа',
                                // «Работает» — первое, что смотрят в блоке про работу
                                fields:'active,hired_at,schedule,track_schedule,work_time_from,work_time_to,has_lunch',
                            },
                            contacts:{
                                label:'Контакты',
                                fields:'phone,address',
                            },
                            // Размеры короткие, в две колонки заняли бы пол-экрана впустую
                            // Ровно то, что стоит в их карточке учёта спецодежды
                            sizes:{
                                label:'Размеры',
                                fields:'height,size_cloth,size_shoe',
                            },
                        },
                    },
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$name}', // шаблон записей для автокомплект
                        // Автокомплит открыт всем (выпадашки в gtsCraft, подотчёте и т.д.), но без персональных данных
                        select:['id','name','active','user_id','post_id'],
                        where:{
                            "name:LIKE":"%query%", // Условие поиска в поле
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                    actions:{
                        read:{ groups:HR_G },
                        update:{
                            groups:'Administrator,hr,Отдел кадров'
                        }
                    },
                    fields:{
                        id:{
                            type:'view',
                        },
                        name:{
                            label:'ФИО сотрудника',
                            type:'text',
                        },
                        active:{
                            label:'Работает',
                            type:'boolean',
                        },
                        user_id:{
                            label:'Пользователь',
                            type:'autocomplete',
                            table:'osModUser',
                        },
                        post_id:{
                            label:'Должность',
                            type:'autocomplete',
                            table:'osPost',
                        },
                        track_schedule:{
                            label:'Учитывать расписание',
                            type:'boolean',
                        },
                        work_time_from:{
                            label:'Начало',
                            type:'text',
                        },
                        work_time_to:{
                            label:'Конец',
                            type:'text',
                        },
                        has_lunch:{
                            label:'Обед',
                            type:'boolean',
                        },
                        photo:{
                            label:'Фото',
                            type:'file',
                            mediaSource:8, // foto_emploer → assets/uploads/emploer/
                            class:'osEmployee',
                        },
                        // ── Личное ────────────────────────────────────────
                        birth_date:{
                            label:'Дата рождения',
                            type:'date',
                        },
                        sex:{
                            label:'Пол',
                            type:'select',
                            select_data:[
                                { id: 1, content: 'Мужской' },
                                { id: 2, content: 'Женский' },
                            ],
                        },
                        inn:{
                            label:'ИНН',
                            type:'text',
                        },
                        snils:{
                            label:'СНИЛС',
                            type:'text',
                        },
                        // ── Работа ────────────────────────────────────────
                        hired_at:{
                            label:'Дата приёма',
                            type:'date',
                        },
                        schedule:{
                            label:'График работы',
                            type:'select',
                            select_data:[
                                { id: '5/2', content: '5/2' },
                                { id: '2/2', content: '2/2' },
                                { id: '6/1', content: '6/1' },
                                { id: '1/3', content: '1/3' },
                                { id: 'Сменный', content: 'Сменный' },
                                { id: 'Гибкий', content: 'Гибкий' },
                            ],
                        },
                        // ── Контакты ──────────────────────────────────────
                        phone:{
                            label:'Рабочий телефон',
                            type:'text',
                        },
                        address:{
                            label:'Адрес проживания',
                            type:'text',
                            col_span:2,
                        },
                        // ── Размеры: выдача спецодежды и печать карточки учёта СИЗ ──
                        height:{
                            label:'Рост',
                            type:'text',
                        },
                        size_cloth:{
                            label:'Размер одежды',
                            type:'text',
                        },
                        size_shoe:{
                            label:'Размер обуви',
                            type:'text',
                        },
                    }
                }
            },
            // Трудовой договор
            osEmpDocContract:{
                table:'osEmpDocContract',
                class:'osEmployeeDoc',
                autocomplete_field:'',
                version:1,
                type: 1,
                authenticated:true,
                groups:DOC_G,
                permitions:'',
                active:true,
                properties:{
                    limit:50,
                    actions:{
                        read:{},
                        create:{},
                        update:{},
                        delete:{},
                    },
                    query:{
                        where:{ 'osEmployeeDoc.kind':'contract' },
                        sortby:{ 'osEmployeeDoc.date_start':'DESC', 'osEmployeeDoc.id':'DESC' },
                    },
                    fields:{
                        id:{ type:'view' },
                        // Приходит фильтром вкладки и наследуется новой строкой
                        employee_id:{ type:'hidden' },
                        kind:{ type:'hidden', filter:'contract', default:'contract' },
                        name:{ label:'Наименование', type:'text' },
                        date_start:{ label:'Дата', type:'date' },
                        file:{ label:'Документ', type:'file', mediaSource:8 },
                        active:{ label:'Действует', type:'boolean', default:1 },
                        comment:{ label:'Примечание', type:'textarea' },
                    },
                },
            },
            // Дополнительные соглашения
            osEmpDocAgreement:{
                table:'osEmpDocAgreement',
                class:'osEmployeeDoc',
                autocomplete_field:'',
                version:1,
                type: 1,
                authenticated:true,
                groups:DOC_G,
                permitions:'',
                active:true,
                properties:{
                    limit:50,
                    actions:{
                        read:{},
                        create:{},
                        update:{},
                        delete:{},
                    },
                    query:{
                        where:{ 'osEmployeeDoc.kind':'agreement' },
                        sortby:{ 'osEmployeeDoc.date_start':'DESC', 'osEmployeeDoc.id':'DESC' },
                    },
                    fields:{
                        id:{ type:'view' },
                        // Приходит фильтром вкладки и наследуется новой строкой
                        employee_id:{ type:'hidden' },
                        kind:{ type:'hidden', filter:'agreement', default:'agreement' },
                        name:{ label:'Наименование', type:'text' },
                        date_start:{ label:'Дата подписания', type:'date' },
                        date_end:{ label:'Дата вступления', type:'date' },
                        file:{ label:'Документ', type:'file', mediaSource:8 },
                        active:{ label:'Действует', type:'boolean', default:1 },
                        comment:{ label:'Примечание', type:'textarea' },
                    },
                },
            },
            // Документы о квалификации
            osEmpDocQual:{
                table:'osEmpDocQual',
                class:'osEmployeeDoc',
                autocomplete_field:'',
                version:1,
                type: 1,
                authenticated:true,
                groups:DOC_G,
                permitions:'',
                active:true,
                properties:{
                    limit:50,
                    actions:{
                        read:{},
                        create:{},
                        update:{},
                        delete:{},
                    },
                    query:{
                        where:{ 'osEmployeeDoc.kind':'qualification' },
                        sortby:{ 'osEmployeeDoc.date_start':'DESC', 'osEmployeeDoc.id':'DESC' },
                    },
                    fields:{
                        id:{ type:'view' },
                        // Приходит фильтром вкладки и наследуется новой строкой
                        employee_id:{ type:'hidden' },
                        kind:{ type:'hidden', filter:'qualification', default:'qualification' },
                        name:{ label:'Наименование', type:'text' },
                        category:{ label:'Категория', type:'text' },
                        number:{ label:'Номер', type:'text' },
                        date_start:{ label:'Дата выдачи', type:'date' },
                        date_end:{ label:'Действует до', type:'date' },
                        file:{ label:'Документ', type:'file', mediaSource:8 },
                        active:{ label:'Действует', type:'boolean', default:1 },
                        comment:{ label:'Примечание', type:'textarea' },
                    },
                },
            },

            // СИЗ сотрудника: что выдали, когда, сколько и почём
            osEmpPpe:{
                table:'osEmpPpe',
                class:'osEmployeePpe',
                autocomplete_field:'',
                version:1,
                type: 1,
                authenticated:true,
                groups:PPE_G,
                permitions:'',
                active:true,
                properties:{
                    limit:50,
                    actions:{
                        read:{},
                        create:{},
                        update:{},
                        delete:{},
                    },
                    query:{
                        sortby:{ 'osEmployeePpe.issue_date':'DESC', 'osEmployeePpe.id':'DESC' },
                    },
                    fields:{
                        id:{ type:'view' },
                        // Приходит фильтром вкладки и наследуется новой строкой
                        employee_id:{ type:'hidden' },
                        name:{ label:'Наименование', type:'text', 'min-width':'250px' },
                        issue_date:{ label:'Дата выдачи', type:'date', default:'now' },
                        count:{ label:'Кол-во', type:'number', default:1 },
                        price:{ label:'Цена', type:'decimal' },
                    },
                },
            },

            osEmployeeChild:{
                table:'osEmployeeChild', //Название таблицы
                // Строка этой таблицы — СОТРУДНИК (и её id — osEmployee.id, так отдаёт
                // select), поэтому основной класс тоже он. С классом osTree правка уходила
                // в узел дерева с тем же id: у 11 сотрудников такой узел есть, и снятая
                // у человека галка «Работает» выключила бы, например, корень «ВК24».
                class:'osEmployee',
                autocomplete_field:'', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:11, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:HR_G, //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: {
                    query:{
                        // innerJoin, а не left: в списке подразделения нужны только те,
                        // кто стоит в дереве, иначе туда попали бы все сотрудники базы
                        innerJoin:{
                            osTree:{
                                class:'osTree',
                                on:"osTree.class = 'osEmployee' and osTree.target_id = osEmployee.id"
                            }
                        },
                        select:{
                            osEmployee:'*',
                            osTree:'osTree.id as tree_id'
                        },
                        // Список подразделения ищут глазами по фамилии
                        sortby:{ 'osEmployee.name':'ASC' }
                    },
                    actions:{
                        read:{},
                        send_trip: SEND_TRIP,
                        update:{
                            groups:'Administrator,hr,Отдел кадров'
                        }
                    },
                    fields:{
                        id:{
                            type:'view',
                            class:'osEmployee',
                        },
                        // Фильтр вкладки «Сотрудники» приходит по parents_ids — он в дереве
                        parents_ids:{
                            type:'hidden',
                            class:'osTree',
                        },
                        tree_id:{
                            type:'hidden',
                            class:'osTree',
                            field:'id',
                        },
                        name:{
                            label:'ФИО сотрудника',
                            type:'text',
                            class:'osEmployee',
                        },
                        active:{
                            label:'Работает',
                            type:'boolean',
                            class:'osEmployee',
                            filter:{
                                value: 1, matchMode: 'equals'
                            }
                        },
                        user_id:{
                            label:'Пользователь',
                            type:'autocomplete',
                            table:'osModUser',
                            class:'osEmployee',
                        },
                        post_id:{
                            label:'Должность',
                            type:'autocomplete',
                            table:'osPost',
                            class:'osEmployee',
                        },
                    }
                }
            },
            // Отсутствия сотрудника (отпуск / больничный / отгул / прогул) — для Люси v2 (gtsCraft).
            // Правят начцеха и отдел кадров.
            osAbsence:{
                table:'osAbsence',
                version:4,
                type: 1,
                authenticated:true,
                groups:'',
                permitions:'',
                active:true,
                properties: {
                    actions:{
                        read:{ groups:ABS_G },
                        create:{ groups:ABS_G },
                        update:{ groups:ABS_G },
                        delete:{ groups:ABS_G }
                    },
                    query:{
                        class:'osAbsence',
                        leftJoin:{
                            osEmployee:{ class:'osEmployee', on:'osEmployee.id = osAbsence.employee_id' }
                        },
                        select:{ osAbsence:'*', osEmployee:'osEmployee.name as employee_name' },
                        sortby:{ 'osAbsence.date_from':'DESC' }
                    },
                    fields:{
                        id:{ type:'view' },
                        employee_id:{ label:'Сотрудник', type:'autocomplete', table:'osEmployee' },
                        type:{
                            label:'Причина',
                            type:'select',
                            select_data:[
                                { id:1, content:'Отпуск' },
                                { id:2, content:'Больничный' },
                                { id:3, content:'Отгул' },
                                { id:4, content:'Командировка' },
                                { id:5, content:'Прогул' }
                            ]
                        },
                        date_from:{ label:'С', type:'date' },
                        date_to:{ label:'По', type:'date' },
                        filial_id:{ label:'В филиал (командировка)', type:'autocomplete', table:'osFilial' },
                        comment:{ label:'Примечание', type:'textarea' }
                    }
                }
            },
            // Цеховые сотрудники (в пути по дереву есть отдел с sync_to_zeh) — для выбора
            // сотрудника на страницах начцеха; только работающие, по алфавиту
            osEmployeeZeh:{
                table:'osEmployeeZeh',
                class:'osEmployee',
                version:4,
                type: 1,
                authenticated:true,
                groups:'',
                permitions:'',
                active:true,
                properties: {
                    autocomplete:{
                        tpl:'{$name}',
                        select:['id','name'],
                        where:{ 'osEmployee.name:LIKE':'%query%' },
                        query:{
                            innerJoin:{
                                empNode:{ class:'osTree', on:"empNode.class = 'osEmployee' AND empNode.target_id = osEmployee.id" },
                                zehNode:{ class:'osTree', on:"zehNode.class = 'osDepartment' AND empNode.parents_ids LIKE CONCAT('%#', zehNode.id, '#%')" },
                                zehDep:{ class:'osDepartment', on:'zehDep.id = zehNode.target_id AND zehDep.sync_to_zeh = 1' },
                            },
                            where:{ 'osEmployee.active':1 },
                            groupby:'osEmployee.id',
                            sortby:{ 'osEmployee.name':'ASC' },
                        },
                        limit:0,
                    },
                    limit:100,
                    // Таблица на странице «Отсутствия и командировки»: отметить людей → «В командировку»
                    query:{
                        class:'osEmployee',
                        innerJoin:{
                            empNode:{ class:'osTree', on:"empNode.class = 'osEmployee' AND empNode.target_id = osEmployee.id" },
                            zehNode:{ class:'osTree', on:"zehNode.class = 'osDepartment' AND empNode.parents_ids LIKE CONCAT('%#', zehNode.id, '#%')" },
                            zehDep:{ class:'osDepartment', on:'zehDep.id = zehNode.target_id AND zehDep.sync_to_zeh = 1' },
                        },
                        where:{ 'osEmployee.active':1 },
                        select:{ osEmployee:'osEmployee.id, osEmployee.name, osEmployee.post_id' },
                        groupby:'osEmployee.id',
                        sortby:{ 'osEmployee.name':'ASC' },
                    },
                    actions:{
                        read:{ groups:ABS_G },
                        send_trip: SEND_TRIP,
                    },
                    fields:{
                        id:{ type:'view' },
                        name:{ label:'ФИО', type:'text', readonly:1 },
                        post_id:{ label:'Должность', type:'autocomplete', table:'osPost', readonly:1 },
                    }
                }
            },
            // Отсутствия цеховых для начцеха: сотрудники, у которых в пути по дереву есть
            // отдел с «Синхронизировать в Цех» (sync_to_zeh), все филиалы
            osAbsenceZeh:{
                table:'osAbsenceZeh',
                class:'osAbsence',
                version:6,
                type: 1,
                authenticated:true,
                groups:'',
                permitions:'',
                active:true,
                properties: {
                    actions:{
                        read:{ groups:ABS_G },
                        create:{ groups:ABS_G },
                        update:{ groups:ABS_G },
                        delete:{ groups:ABS_G }
                    },
                    query:{
                        class:'osAbsence',
                        innerJoin:{
                            empNode:{ class:'osTree', on:"empNode.class = 'osEmployee' AND empNode.target_id = osAbsence.employee_id" },
                            zehNode:{ class:'osTree', on:"zehNode.class = 'osDepartment' AND empNode.parents_ids LIKE CONCAT('%#', zehNode.id, '#%')" },
                            zehDep:{ class:'osDepartment', on:'zehDep.id = zehNode.target_id AND zehDep.sync_to_zeh = 1' },
                        },
                        select:{ osAbsence:'*' },
                        groupby:'osAbsence.id',
                        sortby:{ 'osAbsence.date_from':'DESC' }
                    },
                    fields:{
                        id:{ type:'view' },
                        employee_id:{ label:'Сотрудник', type:'autocomplete', table:'osEmployeeZeh' },
                        type:{
                            label:'Причина',
                            type:'select',
                            select_data:[
                                { id:1, content:'Отпуск' },
                                { id:2, content:'Больничный' },
                                { id:3, content:'Отгул' },
                                { id:4, content:'Командировка' },
                                { id:5, content:'Прогул' }
                            ]
                        },
                        date_from:{ label:'С', type:'date' },
                        date_to:{ label:'По', type:'date' },
                        filial_id:{ label:'В филиал (командировка)', type:'autocomplete', table:'osFilial' },
                        comment:{ label:'Примечание', type:'textarea' }
                    }
                }
            },
            osAccess:{
                table:'osAccess', //Название таблицы
                //class:'osAccess', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'os_access_id', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:4, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:HR_G, //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: {
                    actions:{
                        read:{},
                        create:{
                            groups:'Administrator'
                        },
                        update:{
                            groups:'Administrator'
                        },
                        delete:{
                            groups:'Administrator'
                        }
                    },
                    fields:{
                        id:{
                            type:'view',
                        },
                        tree_id:{
                            label:'Элемент структуры',
                            type:'hidden',
                        },
                        user_id:{
                            label:'Пользователь',
                            type:'autocomplete',
                            table:'osModUser',
                        },
                        group_id:{
                            label:'Группа',
                            type:'autocomplete',
                            table:'modUserGroup',
                        },
                        active:{
                            label:'Активен',
                            type:'boolean',
                        },
                    }
                }
            },
        }
    },

    modx:{ //Второй пакет
        name:'modx', //имя пакета MODX
        gtsAPITables:{
            osModUser:{
                table:'osModUser', //Название таблицы
                class:'modUser', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:3, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:HR_G, //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$username}', // шаблон записей для автокомплект
                        query:{
                            sortby:{
                                username:'ASC'
                            }
                        },
                        where:{
                            "username:LIKE":"%query%", // Условие поиска в поле
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                }
            },
            modUserGroup:{
                table:'modUserGroup', //Название таблицы
                class:'modUserGroup', //Класс MODX таблицы базы данных. Если совпадает с table писать не обязательно.
                autocomplete_field:'', //Если задано то при определении полей таблицы автоматически узнает поле autocomplect
                version:2, //при изменении в файле надо обновлять версию, чтобы изменения применились при установке.
                type: 1, //тип таблицы: 1 - таблица PVTables, 2 - таблица JSON, 3 - дерево UniTree
                authenticated:true, //доступ к таблице только аутентифицированным пользователям
                groups:HR_G, //Можно определить группы пользователей которые будут иметь доступ к таблицам.
                permitions:'', //Можно определить разрешения MODX для которых будет разрешён доступ.
                active:true, // Включено. Можно быстро временно выключить таблицу.
                properties: { // свойства таблицы
                    autocomplete:{ // Для таблицы включается автокомплект, который можно затем использовать в полях type:'autocomplete'
                        tpl:'{$name}', // шаблон записей для автокомплект
                        query:{
                            sortby:{
                                name:'ASC'
                            }
                        },
                        where:{
                            "name:LIKE":"%query%", // Условие поиска в поле
                        },
                        limit:0, // число показываемых записей при поиске.
                    },
                }
            },
        }
    }
}
