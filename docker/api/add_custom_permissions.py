# # docker/api/add_custom_permissions.py

# from flask_appbuilder.security.sqla.models import Permission, ViewMenu
# from superset import security_manager, db

# # Define your custom permissions
# permission_names = [
#     "show_menu_tab",
#     "hide_dashboard_tab",
#     "view_only_mode",
#     "export_data",
#     "manage_custom_feature"
# ]

# # Shared view menu
# view_menu_name = "CustomTab"

# # Ensure ViewMenu exists
# view_menu = security_manager.find_view_menu(view_menu_name)
# if not view_menu:
#     view_menu = ViewMenu(name=view_menu_name)
#     db.session.add(view_menu)

# # Create and link each permission
# for permission_name in permission_names:
#     perm = security_manager.find_permission(permission_name)
#     if not perm:
#         perm = Permission(name=permission_name)
#         db.session.add(perm)

#     pvm = security_manager.find_permission_view_menu(permission_name, view_menu_name)
#     if not pvm:
#         security_manager.add_permission_view_menu(permission_name, view_menu_name)
#         print(f"✅ Added: {permission_name} on {view_menu_name}")
#     else:
#         print(f"ℹ️ Already exists: {permission_name} on {view_menu_name}")

# # Commit to DB
# db.session.commit()
# print("\n🎉 Permissions created and linked successfully.")













from flask_appbuilder.security.sqla.models import Permission, ViewMenu
from superset import db, security_manager

def create_custom_permissions():
    permission_names = [
        "show_menu_tab",
        "hide_dashboard_tab",
        "view_only_mode",
        "export_data",
        "manage_custom_feature"
    ]

    view_menu_name = "CustomTab"

    # Create view menu if it doesn't exist
    view_menu = security_manager.find_view_menu(view_menu_name)
    if not view_menu:
        view_menu = ViewMenu(name=view_menu_name)
        db.session.add(view_menu)
        db.session.commit()
        print(f"✅ Created view_menu: {view_menu_name}")
    else:
        print(f"ℹ️ View menu already exists: {view_menu_name}")

    for permission_name in permission_names:
        # Create permission if it doesn't exist
        perm = security_manager.find_permission(permission_name)
        if not perm:
            perm = Permission(name=permission_name)
            db.session.add(perm)
            db.session.commit()
            print(f"✅ Created permission: {permission_name}")
        else:
            print(f"ℹ️ Permission already exists: {permission_name}")

        # Link permission and view menu
        pvm = security_manager.find_permission_view_menu(permission_name, view_menu_name)
        if not pvm:
            security_manager.add_permission_view_menu(permission_name, view_menu_name)
            print(f"✅ Linked: {permission_name} -> {view_menu_name}")
        else:
            print(f"ℹ️ Link already exists: {permission_name} -> {view_menu_name}")

    db.session.commit()
    print("🎉 All custom permissions created and linked.")
