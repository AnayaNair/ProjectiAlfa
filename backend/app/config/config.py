from configparser import ConfigParser
from typing import Any


def config() -> Any:
    # create a parser
    filename = 'database.ini'
    section = 'postgresql'
    parser = ConfigParser()
    # read config file
    parser.read(filename)

    # get section, default to postgresql
    db = {}
    if parser.has_section(section):
        params = parser.items(section)
        for param in params:
            db[param[0]] = param[1]
    else:
        raise Exception('Section {0} not found in the {1} file'.format(section, filename))

    return db

def configlink() -> Any:
    configlink = "http://192.168.29.194:8000/"
    configlink = "http://192.168.56.103:8000/"
    # configlink = "http://203.112.135.5:9000/"
    return configlink