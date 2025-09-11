# from flask import redirect, g, flash, request
# from flask_appbuilder.security.views import AuthDBView
# from superset.security import SupersetSecurityManager
# from flask_appbuilder.security.views import expose
# from flask_login import login_user


# class CustomAuthDBView(AuthDBView):
#     login_template = 'appbuilder/general/security/login_db.html'

#     @expose('/login/', methods=['GET', 'POST'])
#     def login(self):
#         redirect_url = self.appbuilder.get_url_for_index
#         if request.args.get('redirect') is not None:
#             redirect_url = request.args.get('redirect')

#         username = request.args.get('username')

#         if username:
#             user = self.appbuilder.sm.find_user(username)
#             login_user(user, remember=False)
#             return redirect(redirect_url)

#         elif g.user is not None and g.user.is_authenticated:
#             return redirect(redirect_url)

#         else:
#             flash('Unable to auto-login', 'warning')
        
#         # Ensure a valid response is returned even if none of the conditions above are met
#         return super(CustomAuthDBView, self).login()

# class CustomSecurityManager(SupersetSecurityManager):
#     authdbview = CustomAuthDBView

#     def __init__(self, appbuilder):
#         super(CustomSecurityManager, self).__init__(appbuilder)





# from flask import redirect, g, flash, request
# from flask_appbuilder.security.views import AuthDBView
# from superset.security import SupersetSecurityManager
# from flask_appbuilder.security.views import expose
# from flask_login import login_user


# class CustomAuthDBView(AuthDBView):
#     login_template = 'appbuilder/general/security/login_db.html'

#     @expose('/login/', methods=['GET', 'POST'])
#     def login(self):
#         redirect_url = self.appbuilder.get_url_for_index
#         if request.args.get('redirect') is not None:
#             redirect_url = request.args.get('redirect')

#         # 🔹 username query param le lo
#         username = request.args.get('username')

#         if username:
#             # Superset ke DB se user find karo
#             user = self.appbuilder.sm.find_user(username=username)

#             if user:
#                 # Auto-login karao
#                 login_user(user, remember=False)
#                 return redirect(redirect_url)
#             else:
#                 flash(f'User {username} not found!', 'danger')

#         elif g.user is not None and g.user.is_authenticated:
#             return redirect(redirect_url)

#         else:
#             flash('Unable to auto-login', 'warning')
        
#         return super(CustomAuthDBView, self).login()


# class CustomSecurityManager(SupersetSecurityManager):
#     authdbview = CustomAuthDBView

#     def __init__(self, appbuilder):
#         super(CustomSecurityManager, self).__init__(appbuilder)












from flask import redirect, g, flash, request
from flask_appbuilder.security.views import AuthDBView
from superset.security import SupersetSecurityManager
from flask_appbuilder.security.views import expose
from flask_login import login_user


class CustomAuthDBView(AuthDBView):
    login_template = 'appbuilder/general/security/login_db.html'

    @expose('/login/', methods=['GET', 'POST'])
    def login(self):
        # 🔹 Default redirect = Superset index page
        redirect_url = self.appbuilder.get_url_for_index

        # Agar URL me ?redirect= diya hai to usi pe bhej do
        if request.args.get('redirect') is not None:
            redirect_url = request.args.get('redirect')

        # Agar query param me username diya hai
        username = request.args.get('username')

        if username:
            # Superset DB se user find karo
            user = self.appbuilder.sm.find_user(username=username)

            if user:
                # Auto-login karao
                login_user(user, remember=False)
                return redirect(redirect_url)
            else:
                flash(f'User {username} not found!', 'danger')
                return redirect("/")   # 🔹 User not found -> Home page

        # Agar already logged-in hai
        elif g.user is not None and g.user.is_authenticated:
            return redirect(redirect_url)

        # Agar koi username param hi nahi hai → direct home page bhej do
        else:
            return redirect("/")   # 🔹 yahi aapka required change hai


class CustomSecurityManager(SupersetSecurityManager):
    authdbview = CustomAuthDBView

    def __init__(self, appbuilder):
        super(CustomSecurityManager, self).__init__(appbuilder)
