from django.contrib import admin
from .models import Category, Product, Sale, Expense

admin.site.register(Category)
admin.site.register(Product)
admin.site.register(Sale)
admin.site.register(Expense)